'use client'

import { useState, useEffect, useTransition } from 'react'
import Link from 'next/link'
import { analyzeAndSaveDream, deleteDream } from './dream-actions'

export type Dream = {
  id: string
  content: string
  mood: string
  analysis: string | null
  symbols: string[] | null
  created_at: string
}

type TimeTheme = 'morning' | 'day' | 'night'

const MOOD_OPTIONS = [
  {
    label: 'ワクワク',
    emoji: '✨',
    badgeClass: 'bg-amber-400/20 text-amber-200 border-amber-400/40',
    cardBorder: 'border-amber-400/30',
    dayBadgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
    dayCardBorder: 'border-amber-300',
  },
  {
    label: '不思議',
    emoji: '🔮',
    badgeClass: 'bg-purple-400/20 text-purple-200 border-purple-400/40',
    cardBorder: 'border-purple-400/30',
    dayBadgeClass: 'bg-purple-100 text-purple-800 border-purple-300',
    dayCardBorder: 'border-purple-300',
  },
  {
    label: '怖い・悪夢',
    emoji: '🌑',
    badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-500/40',
    cardBorder: 'border-rose-500/30',
    dayBadgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
    dayCardBorder: 'border-rose-300',
  },
  {
    label: '懐かしい',
    emoji: '🌅',
    badgeClass: 'bg-teal-400/20 text-teal-200 border-teal-400/40',
    cardBorder: 'border-teal-400/30',
    dayBadgeClass: 'bg-teal-100 text-teal-800 border-teal-300',
    dayCardBorder: 'border-teal-300',
  },
]

export default function DreamJournalClient({
  dreams,
  userEmail,
  signOutAction,
}: {
  dreams: Dream[]
  userEmail: string
  signOutAction: () => Promise<void>
}) {
  const [selectedMood, setSelectedMood] = useState<string>('不思議')
  const [content, setContent] = useState<string>('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [theme, setTheme] = useState<TimeTheme>('night')

  // 現在時刻から時間帯テーマを自動判定（朝: 5-10時, 昼: 11-17時, 夜: 18-4時）
  useEffect(() => {
    const hour = new Date().getHours()
    if (hour >= 5 && hour < 11) {
      setTheme('morning')
    } else if (hour >= 11 && hour < 18) {
      setTheme('day')
    } else {
      setTheme('night')
    }
  }, [])

  // 頻出シンボルの集計（TOP 5）
  const symbolCounts: Record<string, number> = {}
  dreams.forEach((dream) => {
    dream.symbols?.forEach((sym) => {
      const cleaned = sym.trim()
      if (cleaned) {
        symbolCounts[cleaned] = (symbolCounts[cleaned] || 0) + 1
      }
    })
  })
  const topSymbols = Object.entries(symbolCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  // 時間帯ごとの背景・テキストスタイル
  const themeStyles: Record<
    TimeTheme,
    {
      bg: string
      text: string
      subText: string
      panel: string
      inputBg: string
      label: string
    }
  > = {
    morning: {
      bg: 'bg-gradient-to-br from-rose-200 via-amber-100 to-indigo-200',
      text: 'text-slate-800',
      subText: 'text-slate-600',
      panel: 'bg-white/75 backdrop-blur-md border-white/60 shadow-lg',
      inputBg: 'bg-white/90 text-slate-800 border-amber-200 focus:border-amber-400',
      label: '🌅 朝焼けモード（目覚めの記録）',
    },
    day: {
      bg: 'bg-gradient-to-br from-sky-200 via-blue-100 to-indigo-100',
      text: 'text-slate-800',
      subText: 'text-slate-600',
      panel: 'bg-white/80 backdrop-blur-md border-white/70 shadow-lg',
      inputBg: 'bg-white/95 text-slate-800 border-sky-200 focus:border-sky-400',
      label: '☁️ 青空モード（日中の振り返り）',
    },
    night: {
      bg: 'bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950',
      text: 'text-slate-100',
      subText: 'text-slate-300',
      panel: 'bg-slate-900/70 backdrop-blur-md border-indigo-500/20 shadow-xl',
      inputBg: 'bg-slate-950/80 text-slate-100 border-indigo-500/30 focus:border-indigo-400',
      label: '🌌 星空モード（深夜の深層心理）',
    },
  }

  const currentStyle = themeStyles[theme]
  const isLight = theme === 'morning' || theme === 'day'

  // フォーム送信処理
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrorMsg(null)
    if (!content.trim()) {
      setErrorMsg('夢の内容を入力してください。')
      return
    }

    const formData = new FormData()
    formData.append('content', content)
    formData.append('mood', selectedMood)

    startTransition(async () => {
      const result = await analyzeAndSaveDream(formData)
      if (result?.error) {
        setErrorMsg(result.error)
      } else {
        setContent('')
      }
    })
  }

  return (
    <div className={`min-h-screen transition-colors duration-700 ${currentStyle.bg} ${currentStyle.text}`}>
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
        {/* ヘッダー */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              🌙 AI 夢占い・深層心理ジャーナル
            </h1>
            <p className={`text-xs sm:text-sm mt-1 ${currentStyle.subText}`}>
              ログイン中: {userEmail} ／ {currentStyle.label}
            </p>
          </div>

          {/* テーマ手動切り替え（プレビュー用） & トップ・ログアウト */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className={`flex rounded-lg p-1 text-xs border ${currentStyle.panel}`}>
              <button
                type="button"
                onClick={() => setTheme('morning')}
                className={`px-2 py-1 rounded cursor-pointer ${theme === 'morning' ? 'bg-amber-400 text-slate-900 font-bold' : ''}`}
              >
                朝
              </button>
              <button
                type="button"
                onClick={() => setTheme('day')}
                className={`px-2 py-1 rounded cursor-pointer ${theme === 'day' ? 'bg-sky-400 text-slate-900 font-bold' : ''}`}
              >
                昼
              </button>
              <button
                type="button"
                onClick={() => setTheme('night')}
                className={`px-2 py-1 rounded cursor-pointer ${theme === 'night' ? 'bg-indigo-500 text-white font-bold' : ''}`}
              >
                夜
              </button>
            </div>

            <Link
              href="/"
              className={`text-xs px-3 py-2 rounded-lg border transition ${currentStyle.panel} hover:opacity-80`}
            >
              トップ
            </Link>

            <form action={signOutAction}>
              <button
                type="submit"
                className={`text-xs px-3 py-2 rounded-lg border transition cursor-pointer ${currentStyle.panel} hover:opacity-80`}
              >
                ログアウト
              </button>
            </form>
          </div>
        </header>

        {/* 頻出シンボルランキング */}
        <section className={`rounded-2xl p-5 border ${currentStyle.panel}`}>
          <h2 className="text-sm font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
            <span>🔑 あなたの深層心理キーワード TOP5（頻出シンボル）</span>
          </h2>
          {topSymbols.length === 0 ? (
            <p className={`text-sm ${currentStyle.subText}`}>
              まだデータがありません。最初の夢を記録すると、よく現れる象徴がここに集計されます。
            </p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {topSymbols.map(([symbol, count], index) => (
                <div
                  key={symbol}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-medium border ${
                    isLight
                      ? 'bg-indigo-50 text-indigo-900 border-indigo-200'
                      : 'bg-indigo-500/20 text-indigo-200 border-indigo-400/30'
                  }`}
                >
                  <span className="text-xs opacity-75">#{index + 1}</span>
                  <span>{symbol}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                      isLight ? 'bg-indigo-200 text-indigo-900' : 'bg-indigo-500/40 text-white'
                    }`}
                  >
                    {count}回
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 夢の記録フォーム */}
        <section className={`rounded-2xl p-6 border ${currentStyle.panel}`}>
          <h2 className="text-lg font-bold mb-4">今朝見た夢を記録して占う</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 気分タグ選択 */}
            <div>
              <label className={`block text-xs font-medium mb-2 ${currentStyle.subText}`}>
                目覚めの気分を選んでください
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {MOOD_OPTIONS.map((m) => {
                  const isSelected = selectedMood === m.label
                  return (
                    <button
                      key={m.label}
                      type="button"
                      onClick={() => setSelectedMood(m.label)}
                      className={`py-2 px-3 rounded-xl text-sm font-medium border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        isSelected
                          ? isLight
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-md scale-[1.02]'
                            : 'bg-indigo-500 text-white border-indigo-400 shadow-md scale-[1.02]'
                          : isLight
                            ? 'bg-white/60 text-slate-700 border-slate-200 hover:bg-white'
                            : 'bg-slate-800/60 text-slate-300 border-slate-700 hover:bg-slate-800'
                      }`}
                    >
                      <span>{m.emoji}</span>
                      <span>{m.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 夢の本文入力 */}
            <div>
              <textarea
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                disabled={isPending}
                placeholder="例：白い猫を追いかけて、知らない駅の階段をずっと上っていた…"
                className={`w-full rounded-xl p-3.5 text-sm border outline-none transition ${currentStyle.inputBg}`}
              />
            </div>

            {errorMsg && (
              <p className="text-sm text-rose-500 font-medium">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 px-4 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 transition shadow-md cursor-pointer"
            >
              {isPending ? '🔮 AIが深層心理を読み解いています...' : '✨ 夢を保存してAIに占ってもらう'}
            </button>
          </form>
        </section>

        {/* 過去の夢一覧 */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold">📖 これまでの夢の記録（{dreams.length}件）</h2>

          {dreams.length === 0 ? (
            <div className={`rounded-2xl p-8 text-center border ${currentStyle.panel}`}>
              <p className={currentStyle.subText}>
                まだ夢の記録がありません。上のフォームから最初の夢を記録してみましょう！
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {dreams.map((dream) => {
                const moodInfo =
                  MOOD_OPTIONS.find((m) => m.label === dream.mood) || MOOD_OPTIONS[1]
                const dateStr = new Date(dream.created_at).toLocaleString('ja-JP', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })

                return (
                  <article
                    key={dream.id}
                    className={`rounded-2xl p-5 border transition ${currentStyle.panel} ${
                      isLight ? moodInfo.dayCardBorder : moodInfo.cardBorder
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs px-2.5 py-1 rounded-full font-medium border ${
                            isLight ? moodInfo.dayBadgeClass : moodInfo.badgeClass
                          }`}
                        >
                          {moodInfo.emoji} {dream.mood}
                        </span>
                        <span className={`text-xs ${currentStyle.subText}`}>{dateStr}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('この夢の記録を削除しますか？削除すると元に戻せません。')) {
                            startTransition(() => deleteDream(dream.id))
                          }
                        }}
                        className={`text-xs hover:text-rose-500 transition cursor-pointer ${currentStyle.subText}`}
                        title="この記録を削除"
                      >
                        削除
                      </button>
                    </div>

                    {/* 夢の本文 */}
                    <p className="text-sm sm:text-base whitespace-pre-wrap leading-relaxed mb-4">
                      {dream.content}
                    </p>

                    {/* AIの深層心理分析ボックス */}
                    {dream.analysis && (
                      <div
                        className={`rounded-xl p-4 text-sm space-y-2.5 ${
                          isLight
                            ? 'bg-indigo-50/80 text-slate-700 border border-indigo-100'
                            : 'bg-slate-950/60 text-slate-200 border border-indigo-500/20'
                        }`}
                      >
                        <div className="font-bold text-xs text-indigo-500 flex items-center gap-1">
                          <span>🔮 AI深層心理カウンセリング</span>
                        </div>
                        <p className="leading-relaxed">{dream.analysis}</p>

                        {/* 抽出されたシンボルバッジ */}
                        {dream.symbols && dream.symbols.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {dream.symbols.map((sym, i) => (
                              <span
                                key={i}
                                className={`text-xs px-2.5 py-0.5 rounded-md font-medium ${
                                  isLight
                                    ? 'bg-white text-indigo-700 border border-indigo-200'
                                    : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                                }`}
                              >
                                #{sym}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
