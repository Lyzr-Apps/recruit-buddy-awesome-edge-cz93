'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiUser, FiMapPin, FiBriefcase, FiStar, FiCheck, FiX, FiTarget, FiDollarSign, FiBarChart2, FiAlertCircle, FiThumbsUp, FiThumbsDown, FiArrowLeft } from 'react-icons/fi'

interface PipelineCandidate {
  id: string
  name: string
  currentTitle?: string
  currentCompany?: string
  location?: string
  yearsExperience?: number
  keySkills?: string[]
  relevanceScore?: number
  overallScore?: number
  skillsMatch?: number
  experienceMatch?: number
  culturalFit?: number
  strengths?: string[]
  gaps?: string[]
  matchReasoning?: string
  screeningQuestions?: Array<{ id: number; question: string; category: string; difficulty: string; evaluates: string }>
  screeningEvaluations?: Array<{ question_id: number; score: number; feedback: string }>
  overallSuitabilityScore?: number
  screeningRecommendation?: string
  screeningReasoning?: string
  interviewScheduled?: { scheduled_time: string; meeting_link: string; interview_duration: string; email_sent: boolean; summary: string }
  interviewAnalysis?: {
    competency_scores?: { technical_skills: number; problem_solving: number; communication: number; leadership: number; cultural_fit: number }
    strengths?: string[]
    concerns?: string[]
    overall_score?: number
    recommendation?: string
    recommendation_reasoning?: string
    follow_up_questions?: string[]
  }
  compensation?: {
    role_title?: string
    recommended_base?: number
    recommended_bonus?: string
    recommended_equity?: string
    total_compensation?: string
    market_benchmarks?: { p25: number; p50: number; p75: number; p90: number }
    budget_range?: { min: number; max: number }
    negotiation_strategy?: { target_offer: number; walk_away_point: number; counter_offer_tactics: string[] }
    justification?: string
  }
  stage: string
  requisitionId: string
  summary?: string
}

interface CandidateDetailProps {
  candidate: PipelineCandidate
  onBack: () => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function getRecBadge(rec: string | undefined) {
  if (!rec) return null
  const recLower = rec.toLowerCase().replace(/_/g, ' ')
  let color = 'bg-slate-100 text-slate-700'
  if (recLower.includes('strong') && (recLower.includes('yes') || recLower.includes('hire'))) color = 'bg-green-100 text-green-800'
  else if (recLower.includes('yes') || recLower.includes('hire')) color = 'bg-emerald-100 text-emerald-700'
  else if (recLower.includes('maybe')) color = 'bg-yellow-100 text-yellow-700'
  else if (recLower.includes('no')) color = 'bg-red-100 text-red-700'
  return <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${color}`}>{recLower.charAt(0).toUpperCase() + recLower.slice(1)}</span>
}

function formatCurrency(val: number | string | undefined) {
  if (val === undefined || val === null) return '-'
  const num = typeof val === 'string' ? parseFloat(val.replace(/[^0-9.]/g, '')) : val
  if (isNaN(num)) return String(val)
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(num)
}

export default function CandidateDetail({ candidate, onBack }: CandidateDetailProps) {
  const c = candidate
  const ia = c.interviewAnalysis
  const comp = c.compensation

  return (
    <div className="space-y-4">
      <Button variant="ghost" onClick={onBack} className="text-slate-500 hover:text-slate-900 -ml-2">
        <FiArrowLeft className="mr-2 h-4 w-4" /> Back
      </Button>

      <Card className="rounded-xl border-slate-200">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-slate-200 flex items-center justify-center text-slate-600 text-xl font-semibold shrink-0">
              {c.name?.charAt(0) ?? 'C'}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-slate-900">{c.name}</h2>
              <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-slate-500">
                {c.currentTitle && <span className="flex items-center gap-1"><FiBriefcase className="h-3.5 w-3.5" /> {c.currentTitle}</span>}
                {c.currentCompany && <span>{c.currentCompany}</span>}
                {c.location && <span className="flex items-center gap-1"><FiMapPin className="h-3.5 w-3.5" /> {c.location}</span>}
                {(c.yearsExperience ?? 0) > 0 && <span>{c.yearsExperience} yrs exp</span>}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {Array.isArray(c.keySkills) && c.keySkills.map((skill, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs rounded-lg">{skill}</Badge>
                ))}
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge variant="outline" className="rounded-lg capitalize">{c.stage === 'interviewScheduled' ? 'Interview' : c.stage === 'interviewComplete' ? 'Evaluated' : c.stage}</Badge>
              {(c.overallScore ?? c.relevanceScore) !== undefined && (
                <div className="text-right">
                  <p className="text-2xl font-semibold text-slate-900">{c.overallScore ?? c.relevanceScore}%</p>
                  <p className="text-xs text-slate-500">Match Score</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-slate-100 rounded-xl p-1">
          <TabsTrigger value="overview" className="rounded-lg text-sm">Overview</TabsTrigger>
          <TabsTrigger value="screening" className="rounded-lg text-sm">Screening</TabsTrigger>
          <TabsTrigger value="interview" className="rounded-lg text-sm">Interview</TabsTrigger>
          <TabsTrigger value="offer" className="rounded-lg text-sm">Offer</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 space-y-4">
          {c.summary && (
            <Card className="rounded-xl border-slate-200">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-600">Summary</CardTitle></CardHeader>
              <CardContent>{renderMarkdown(c.summary)}</CardContent>
            </Card>
          )}

          {(c.skillsMatch !== undefined || c.experienceMatch !== undefined || c.culturalFit !== undefined) && (
            <Card className="rounded-xl border-slate-200">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-600">Match Breakdown</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: 'Skills Match', value: c.skillsMatch },
                  { label: 'Experience Match', value: c.experienceMatch },
                  { label: 'Cultural Fit', value: c.culturalFit },
                ].map((m) => m.value !== undefined && (
                  <div key={m.label} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">{m.label}</span>
                      <span className="font-medium text-slate-900">{m.value}%</span>
                    </div>
                    <Progress value={m.value} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.isArray(c.strengths) && c.strengths.length > 0 && (
              <Card className="rounded-xl border-slate-200">
                <CardHeader className="pb-2"><CardTitle className="text-sm text-green-600 flex items-center gap-1"><FiThumbsUp className="h-3.5 w-3.5" /> Strengths</CardTitle></CardHeader>
                <CardContent>
                  <ul className="space-y-1">
                    {c.strengths.map((s, i) => <li key={i} className="text-sm text-slate-700 flex items-start gap-2"><FiCheck className="h-3.5 w-3.5 text-green-500 mt-0.5 shrink-0" /> {s}</li>)}
                  </ul>
                </CardContent>
              </Card>
            )}
            {Array.isArray(c.gaps) && c.gaps.length > 0 && (
              <Card className="rounded-xl border-slate-200">
                <CardHeader className="pb-2"><CardTitle className="text-sm text-orange-600 flex items-center gap-1"><FiAlertCircle className="h-3.5 w-3.5" /> Gaps</CardTitle></CardHeader>
                <CardContent>
                  <ul className="space-y-1">
                    {c.gaps.map((g, i) => <li key={i} className="text-sm text-slate-700 flex items-start gap-2"><FiX className="h-3.5 w-3.5 text-orange-500 mt-0.5 shrink-0" /> {g}</li>)}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          {c.matchReasoning && (
            <Card className="rounded-xl border-slate-200">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-600">Match Reasoning</CardTitle></CardHeader>
              <CardContent>{renderMarkdown(c.matchReasoning)}</CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="screening" className="mt-4 space-y-4">
          {!Array.isArray(c.screeningQuestions) || c.screeningQuestions.length === 0 ? (
            <Card className="rounded-xl border-slate-200">
              <CardContent className="p-8 text-center">
                <FiTarget className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No screening data yet. Move this candidate to the screening stage to generate assessment questions.</p>
              </CardContent>
            </Card>
          ) : (
            <>
              {c.overallSuitabilityScore !== undefined && (
                <div className="flex items-center gap-4">
                  <div className="text-center p-4 bg-slate-50 rounded-xl">
                    <p className="text-3xl font-semibold text-slate-900">{c.overallSuitabilityScore}</p>
                    <p className="text-xs text-slate-500">Suitability Score</p>
                  </div>
                  {getRecBadge(c.screeningRecommendation)}
                </div>
              )}

              <Card className="rounded-xl border-slate-200">
                <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-600">Screening Questions</CardTitle></CardHeader>
                <CardContent>
                  <ScrollArea className="max-h-[400px]">
                    <div className="space-y-3">
                      {c.screeningQuestions.map((q, idx) => {
                        const evaluation = Array.isArray(c.screeningEvaluations) ? c.screeningEvaluations.find((e) => e?.question_id === q?.id) : undefined
                        return (
                          <div key={idx} className="p-3 bg-slate-50 rounded-lg space-y-2">
                            <div className="flex items-start justify-between">
                              <p className="text-sm font-medium text-slate-800">Q{(q?.id ?? idx + 1)}: {q?.question ?? ''}</p>
                              {evaluation && <Badge variant="secondary" className="rounded-lg text-xs">{evaluation.score}/10</Badge>}
                            </div>
                            <div className="flex gap-2 text-xs">
                              <Badge variant="outline" className="rounded-md">{q?.category ?? ''}</Badge>
                              <Badge variant="outline" className="rounded-md">{q?.difficulty ?? ''}</Badge>
                            </div>
                            <p className="text-xs text-slate-500">Evaluates: {q?.evaluates ?? ''}</p>
                            {evaluation?.feedback && <p className="text-xs text-slate-600 bg-white p-2 rounded-md border border-slate-100">{evaluation.feedback}</p>}
                          </div>
                        )
                      })}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {c.screeningReasoning && (
                <Card className="rounded-xl border-slate-200">
                  <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-600">Recommendation Reasoning</CardTitle></CardHeader>
                  <CardContent>{renderMarkdown(c.screeningReasoning)}</CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="interview" className="mt-4 space-y-4">
          {c.interviewScheduled && (
            <Card className="rounded-xl border-slate-200">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-600">Interview Schedule</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-slate-500">Time:</span> <span className="font-medium text-slate-900">{c.interviewScheduled.scheduled_time}</span></div>
                  <div><span className="text-slate-500">Duration:</span> <span className="font-medium text-slate-900">{c.interviewScheduled.interview_duration}</span></div>
                </div>
                {c.interviewScheduled.meeting_link && (
                  <a href={c.interviewScheduled.meeting_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline">Meeting Link</a>
                )}
                {c.interviewScheduled.email_sent && <Badge variant="secondary" className="rounded-lg text-xs"><FiCheck className="mr-1 h-3 w-3" /> Invitations Sent</Badge>}
                {c.interviewScheduled.summary && <p className="text-sm text-slate-600">{c.interviewScheduled.summary}</p>}
              </CardContent>
            </Card>
          )}

          {!ia ? (
            <Card className="rounded-xl border-slate-200">
              <CardContent className="p-8 text-center">
                <FiBarChart2 className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No interview analysis yet. Analyze the interview after it&apos;s completed.</p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="flex items-center gap-4 flex-wrap">
                <div className="text-center p-4 bg-slate-50 rounded-xl">
                  <p className="text-3xl font-semibold text-slate-900">{ia.overall_score ?? '-'}/10</p>
                  <p className="text-xs text-slate-500">Overall Score</p>
                </div>
                {getRecBadge(ia.recommendation)}
              </div>

              {ia.competency_scores && (
                <Card className="rounded-xl border-slate-200">
                  <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-600">Competency Scores</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {Object.entries(ia.competency_scores).map(([key, val]) => (
                      <div key={key} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600 capitalize">{key.replace(/_/g, ' ')}</span>
                          <span className="font-medium text-slate-900">{val ?? 0}/10</span>
                        </div>
                        <Progress value={((val ?? 0) / 10) * 100} className="h-2" />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Array.isArray(ia.strengths) && ia.strengths.length > 0 && (
                  <Card className="rounded-xl border-slate-200">
                    <CardHeader className="pb-2"><CardTitle className="text-sm text-green-600 flex items-center gap-1"><FiThumbsUp className="h-3.5 w-3.5" /> Strengths</CardTitle></CardHeader>
                    <CardContent>
                      <ul className="space-y-1">{ia.strengths.map((s, i) => <li key={i} className="text-sm text-slate-700 flex items-start gap-2"><FiCheck className="h-3.5 w-3.5 text-green-500 mt-0.5 shrink-0" /> {s}</li>)}</ul>
                    </CardContent>
                  </Card>
                )}
                {Array.isArray(ia.concerns) && ia.concerns.length > 0 && (
                  <Card className="rounded-xl border-slate-200">
                    <CardHeader className="pb-2"><CardTitle className="text-sm text-red-600 flex items-center gap-1"><FiThumbsDown className="h-3.5 w-3.5" /> Concerns</CardTitle></CardHeader>
                    <CardContent>
                      <ul className="space-y-1">{ia.concerns.map((con, i) => <li key={i} className="text-sm text-slate-700 flex items-start gap-2"><FiAlertCircle className="h-3.5 w-3.5 text-red-500 mt-0.5 shrink-0" /> {con}</li>)}</ul>
                    </CardContent>
                  </Card>
                )}
              </div>

              {ia.recommendation_reasoning && (
                <Card className="rounded-xl border-slate-200">
                  <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-600">Reasoning</CardTitle></CardHeader>
                  <CardContent>{renderMarkdown(ia.recommendation_reasoning)}</CardContent>
                </Card>
              )}

              {Array.isArray(ia.follow_up_questions) && ia.follow_up_questions.length > 0 && (
                <Card className="rounded-xl border-slate-200">
                  <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-600">Follow-up Questions</CardTitle></CardHeader>
                  <CardContent>
                    <ul className="space-y-1">{ia.follow_up_questions.map((q, i) => <li key={i} className="text-sm text-slate-700 flex items-start gap-2"><span className="text-slate-400 text-xs font-medium mt-0.5">{i + 1}.</span> {q}</li>)}</ul>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="offer" className="mt-4 space-y-4">
          {!comp ? (
            <Card className="rounded-xl border-slate-200">
              <CardContent className="p-8 text-center">
                <FiDollarSign className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No offer data yet. Prepare an offer after the interview evaluation.</p>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card className="rounded-xl border-slate-200">
                <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-600">Compensation Recommendation</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-3 bg-slate-50 rounded-xl text-center">
                      <p className="text-lg font-semibold text-slate-900">{formatCurrency(comp.recommended_base)}</p>
                      <p className="text-xs text-slate-500">Base Salary</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl text-center">
                      <p className="text-lg font-semibold text-slate-900">{comp.recommended_bonus ?? '-'}</p>
                      <p className="text-xs text-slate-500">Bonus</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl text-center">
                      <p className="text-lg font-semibold text-slate-900">{comp.recommended_equity ?? '-'}</p>
                      <p className="text-xs text-slate-500">Equity</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-xl text-center">
                      <p className="text-lg font-semibold text-green-700">{comp.total_compensation ?? '-'}</p>
                      <p className="text-xs text-green-600">Total Comp</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {comp.market_benchmarks && (
                <Card className="rounded-xl border-slate-200">
                  <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-600">Market Benchmarks</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {(['p25', 'p50', 'p75', 'p90'] as const).map((pct) => {
                        const val = comp.market_benchmarks?.[pct] ?? 0
                        const maxVal = comp.market_benchmarks?.p90 ?? 1
                        const barWidth = maxVal > 0 ? (val / maxVal) * 100 : 0
                        const isRecommended = comp.recommended_base !== undefined && Math.abs(val - (comp.recommended_base ?? 0)) < (comp.recommended_base ?? 1) * 0.05
                        return (
                          <div key={pct} className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span className="text-slate-600 uppercase">{pct}</span>
                              <span className={`font-medium ${isRecommended ? 'text-green-700' : 'text-slate-900'}`}>{formatCurrency(val)} {isRecommended ? '(Recommended)' : ''}</span>
                            </div>
                            <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${isRecommended ? 'bg-green-500' : 'bg-slate-400'}`} style={{ width: `${barWidth}%` }} />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {comp.negotiation_strategy && (
                <Card className="rounded-xl border-slate-200">
                  <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-600">Negotiation Strategy</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-blue-50 rounded-xl">
                        <p className="text-xs text-blue-600 mb-1">Target Offer</p>
                        <p className="text-lg font-semibold text-blue-800">{formatCurrency(comp.negotiation_strategy.target_offer)}</p>
                      </div>
                      <div className="p-3 bg-red-50 rounded-xl">
                        <p className="text-xs text-red-600 mb-1">Walk-away Point</p>
                        <p className="text-lg font-semibold text-red-800">{formatCurrency(comp.negotiation_strategy.walk_away_point)}</p>
                      </div>
                    </div>
                    {Array.isArray(comp.negotiation_strategy.counter_offer_tactics) && comp.negotiation_strategy.counter_offer_tactics.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase mb-2">Counter-Offer Tactics</p>
                        <ul className="space-y-1">
                          {comp.negotiation_strategy.counter_offer_tactics.map((t, i) => (
                            <li key={i} className="text-sm text-slate-700 flex items-start gap-2"><FiTarget className="h-3.5 w-3.5 text-slate-400 mt-0.5 shrink-0" /> {t}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {comp.justification && (
                <Card className="rounded-xl border-slate-200">
                  <CardHeader className="pb-2"><CardTitle className="text-sm text-slate-600">Justification</CardTitle></CardHeader>
                  <CardContent>{renderMarkdown(comp.justification)}</CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
