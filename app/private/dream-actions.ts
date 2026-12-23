'use server'

import { createClient } from '@/utils/supabase/server'
import { ApiError, GoogleGenAI, Type } from '@google/genai'
import { revalidatePath } from 'next/cache'

// Gemini API クライアントを初期化（環境変数 GEMINI_API_KEY を自動で読み込みます）
const ai = new GoogleGenAI()

export async function analyzeAndSaveDream(formData: FormData) {
  const content = formData.get('content') as string
  const mood = formData.get('mood') as string

  if (!content || !content.trim()) {
    return { error: '夢の内容を入力してください。' }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'ログインが必要です。' }
  }

  try {
    // 1. Gemini に夢の分析とシンボル抽出を依頼する（JSON形式で確実に受け取る設定）
    const prompt = `あなたは優しく洞察力のある夢占い師兼心理カウンセラーです。
ユーザーが記録した夢の内容と目覚めの気分から、深層心理の分析と、夢に出てきた重要なシンボル（象徴的なキーワード）を抽出してください。

【目覚めの気分】: ${mood || 'ふつう'}
【夢の内容】:
${content}

出力ルール:
- analysis: 夢の象徴が示す心理状態と、今日を前向きに過ごすための優しいアドバイスを、150〜250文字程度のわかりやすい日本語で書いてください。
- symbols: 夢の中で特に印象的なモチーフ・場所・登場人物・行動などの単語（名詞や短いフレーズ）を2〜4個抽出してください（例: ["空", "猫", "遅刻"]）。`

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: {
              type: Type.STRING,
              description: '深層心理の分析と優しいアドバイス（150〜250文字）',
            },
            symbols: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '夢の重要なシンボル（2〜4個の短い単語）',
            },
          },
          required: ['analysis', 'symbols'],
        },
      },
    })

    // 2. AIからの返答（JSON文字列）を取り出す
    const resultText = response.text
    if (!resultText) {
      throw new Error('AIからの応答が空でした。')
    }
    const parsed = JSON.parse(resultText) as {
      analysis: string
      symbols: string[]
    }

    // 3. Supabase の dreams テーブルに保存する
    const { error: dbError } = await supabase.from('dreams').insert({
      user_id: user.id,
      content: content.trim(),
      mood: mood || '不思議',
      analysis: parsed.analysis,
      symbols: parsed.symbols,
    })

    if (dbError) {
      console.error('Supabase insert error:', dbError)
      return { error: 'データベースへの保存に失敗しました。' }
    }

    // 4. 画面のデータを最新状態に更新する
    revalidatePath('/private')
    return { success: true }
  } catch (err: unknown) {
    console.error('Dream analysis error:', err)
    if (err instanceof ApiError && err.status === 429) {
      return { error: 'AIが混み合っています。しばらく待ってから、もう一度お試しください。' }
    }
    return { error: 'AIの分析に失敗しました。時間をおいて、もう一度お試しください。' }
  }
}

export async function deleteDream(dreamId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return

  await supabase
    .from('dreams')
    .delete()
    .eq('id', dreamId)
    .eq('user_id', user.id)

  revalidatePath('/private')
}