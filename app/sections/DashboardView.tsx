'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { FiBriefcase, FiUsers, FiCalendar, FiClock, FiAlertCircle, FiTarget, FiTrendingUp, FiBarChart2, FiPlus, FiChevronRight, FiActivity } from 'react-icons/fi'

interface Requisition {
  id: string
  title: string
  department: string
  location: string
  salaryMin: number
  salaryMax: number
  description: string
  requirements: string
  daysOpen: number
  recruiter: string
  candidateCounts: {
    sourced: number
    matched: number
    screening: number
    interviewScheduled: number
    interviewComplete: number
    offer: number
    hired: number
  }
}

interface StageMetric {
  stage: string
  candidate_count: number
  avg_days_in_stage: number
  conversion_rate: number
}

interface PipelineSummaryData {
  executive_summary?: string
  total_open_roles?: number
  total_active_candidates?: number
  avg_time_to_hire_days?: number
  stage_metrics?: StageMetric[]
  bottlenecks?: string[]
  urgent_items?: string[]
  recommendations?: string[]
}

interface DashboardViewProps {
  requisitions: Requisition[]
  pipelineSummary: PipelineSummaryData | null
  onGenerateSummary: () => void
  onSelectRequisition: (req: Requisition) => void
  onAddRequisition: () => void
  summaryLoading: boolean
  summaryError: string | null
  sampleMode: boolean
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInlineText(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInlineText(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInlineText(line)}</p>
      })}
    </div>
  )
}

function formatInlineText(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

export default function DashboardView({
  requisitions,
  pipelineSummary,
  onGenerateSummary,
  onSelectRequisition,
  onAddRequisition,
  summaryLoading,
  summaryError,
  sampleMode,
}: DashboardViewProps) {
  const totalCandidates = requisitions.reduce((sum, r) => {
    const c = r.candidateCounts
    return sum + c.sourced + c.matched + c.screening + c.interviewScheduled + c.interviewComplete + c.offer + c.hired
  }, 0)

  const interviewsThisWeek = requisitions.reduce((sum, r) => sum + r.candidateCounts.interviewScheduled, 0)
  const offersPending = requisitions.reduce((sum, r) => sum + r.candidateCounts.offer, 0)

  const stageColors: Record<string, string> = {
    sourced: 'bg-blue-500',
    matched: 'bg-purple-500',
    screening: 'bg-yellow-500',
    interviewScheduled: 'bg-orange-500',
    interviewComplete: 'bg-teal-500',
    offer: 'bg-green-500',
    hired: 'bg-emerald-600',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h2>
          <p className="text-sm text-slate-500 mt-1">Overview of your hiring pipeline</p>
        </div>
        <Button onClick={onAddRequisition} className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl">
          <FiPlus className="mr-2 h-4 w-4" /> New Requisition
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Open Roles', value: requisitions.length, icon: FiBriefcase, color: 'text-blue-600' },
          { label: 'Active Candidates', value: totalCandidates, icon: FiUsers, color: 'text-purple-600' },
          { label: 'Interviews Scheduled', value: interviewsThisWeek, icon: FiCalendar, color: 'text-orange-600' },
          { label: 'Offers Pending', value: offersPending, icon: FiTarget, color: 'text-green-600' },
        ].map((stat) => (
          <Card key={stat.label} className="backdrop-blur-md bg-white/75 border border-white/20 shadow-md rounded-xl">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{stat.label}</p>
                  <p className="text-3xl font-semibold text-slate-900 mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-xl bg-slate-100 ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Open Requisitions</h3>
            <Badge variant="secondary" className="rounded-lg">{requisitions.length} active</Badge>
          </div>

          {requisitions.length === 0 && !sampleMode && (
            <Card className="rounded-xl border-slate-200">
              <CardContent className="p-8 text-center">
                <FiBriefcase className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No requisitions yet. Click &quot;New Requisition&quot; to get started.</p>
              </CardContent>
            </Card>
          )}

          <div className="space-y-3">
            {requisitions.map((req) => {
              const counts = req.candidateCounts
              const total = counts.sourced + counts.matched + counts.screening + counts.interviewScheduled + counts.interviewComplete + counts.offer + counts.hired
              return (
                <Card key={req.id} className="rounded-xl border-slate-200 hover:shadow-md transition-all duration-200 cursor-pointer" onClick={() => onSelectRequisition(req)}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-slate-900">{req.title}</h4>
                        <p className="text-xs text-slate-500">{req.department} -- {req.location}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs rounded-lg">
                          <FiClock className="mr-1 h-3 w-3" /> {req.daysOpen}d
                        </Badge>
                        <FiChevronRight className="h-4 w-4 text-slate-400" />
                      </div>
                    </div>
                    {total > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex h-2 rounded-full overflow-hidden bg-slate-100">
                          {Object.entries(counts).map(([stage, count]) => {
                            if (count === 0) return null
                            const pct = (count / total) * 100
                            return <div key={stage} className={`${stageColors[stage] ?? 'bg-slate-300'}`} style={{ width: `${pct}%` }} />
                          })}
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                          {Object.entries(counts).filter(([, c]) => c > 0).map(([stage, count]) => (
                            <span key={stage} className="flex items-center gap-1">
                              <span className={`inline-block w-2 h-2 rounded-full ${stageColors[stage] ?? 'bg-slate-300'}`} />
                              {stage === 'interviewScheduled' ? 'Interview' : stage === 'interviewComplete' ? 'Evaluated' : stage.charAt(0).toUpperCase() + stage.slice(1)}: {count}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {total === 0 && <p className="text-xs text-slate-400">No candidates yet</p>}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>

        <div className="space-y-4">
          <Card className="rounded-xl border-slate-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <FiBarChart2 className="h-4 w-4 text-slate-600" /> Pipeline Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!pipelineSummary && !summaryLoading && (
                <div className="text-center py-4">
                  <FiActivity className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-slate-500 mb-3">Generate an AI-powered pipeline analysis</p>
                  <Button onClick={onGenerateSummary} disabled={summaryLoading} className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl w-full">
                    <FiTrendingUp className="mr-2 h-4 w-4" /> Generate Summary
                  </Button>
                </div>
              )}

              {summaryLoading && (
                <div className="flex flex-col items-center py-6 gap-2">
                  <Spinner className="h-6 w-6 text-slate-600" />
                  <p className="text-sm text-slate-500">Analyzing pipeline...</p>
                </div>
              )}

              {summaryError && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
                  <FiAlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-red-700">{summaryError}</p>
                </div>
              )}

              {pipelineSummary && (
                <ScrollArea className="max-h-[500px]">
                  <div className="space-y-4 pr-2">
                    <div>
                      <p className="text-xs font-medium text-slate-500 uppercase mb-1">Executive Summary</p>
                      {renderMarkdown(pipelineSummary.executive_summary ?? '')}
                    </div>
                    <Separator />
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center p-2 bg-slate-50 rounded-lg">
                        <p className="text-lg font-semibold text-slate-900">{pipelineSummary.total_open_roles ?? 0}</p>
                        <p className="text-xs text-slate-500">Open Roles</p>
                      </div>
                      <div className="text-center p-2 bg-slate-50 rounded-lg">
                        <p className="text-lg font-semibold text-slate-900">{pipelineSummary.total_active_candidates ?? 0}</p>
                        <p className="text-xs text-slate-500">Candidates</p>
                      </div>
                      <div className="text-center p-2 bg-slate-50 rounded-lg">
                        <p className="text-lg font-semibold text-slate-900">{pipelineSummary.avg_time_to_hire_days ?? 0}</p>
                        <p className="text-xs text-slate-500">Avg Days</p>
                      </div>
                    </div>

                    {Array.isArray(pipelineSummary.stage_metrics) && pipelineSummary.stage_metrics.length > 0 && (
                      <>
                        <Separator />
                        <div>
                          <p className="text-xs font-medium text-slate-500 uppercase mb-2">Stage Metrics</p>
                          <div className="space-y-2">
                            {pipelineSummary.stage_metrics.map((sm, idx) => (
                              <div key={idx} className="flex items-center justify-between text-sm p-2 bg-slate-50 rounded-lg">
                                <span className="font-medium text-slate-700">{sm?.stage ?? 'Unknown'}</span>
                                <div className="flex gap-3 text-xs text-slate-500">
                                  <span>{sm?.candidate_count ?? 0} candidates</span>
                                  <span>{sm?.avg_days_in_stage ?? 0}d avg</span>
                                  <span>{sm?.conversion_rate ?? 0}%</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    {Array.isArray(pipelineSummary.bottlenecks) && pipelineSummary.bottlenecks.length > 0 && (
                      <>
                        <Separator />
                        <div>
                          <p className="text-xs font-medium text-red-600 uppercase mb-2">Bottlenecks</p>
                          <ul className="space-y-1">
                            {pipelineSummary.bottlenecks.map((b, idx) => (
                              <li key={idx} className="text-sm text-slate-700 flex items-start gap-2">
                                <FiAlertCircle className="h-3.5 w-3.5 text-red-500 mt-0.5 shrink-0" />
                                {b}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </>
                    )}

                    {Array.isArray(pipelineSummary.urgent_items) && pipelineSummary.urgent_items.length > 0 && (
                      <>
                        <Separator />
                        <div>
                          <p className="text-xs font-medium text-orange-600 uppercase mb-2">Urgent Items</p>
                          <ul className="space-y-1">
                            {pipelineSummary.urgent_items.map((u, idx) => (
                              <li key={idx} className="text-sm text-slate-700 flex items-start gap-2">
                                <FiClock className="h-3.5 w-3.5 text-orange-500 mt-0.5 shrink-0" />
                                {u}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </>
                    )}

                    {Array.isArray(pipelineSummary.recommendations) && pipelineSummary.recommendations.length > 0 && (
                      <>
                        <Separator />
                        <div>
                          <p className="text-xs font-medium text-green-600 uppercase mb-2">Recommendations</p>
                          <ul className="space-y-1">
                            {pipelineSummary.recommendations.map((r, idx) => (
                              <li key={idx} className="text-sm text-slate-700 flex items-start gap-2">
                                <FiTarget className="h-3.5 w-3.5 text-green-500 mt-0.5 shrink-0" />
                                {r}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </>
                    )}

                    <Button onClick={onGenerateSummary} variant="outline" className="w-full rounded-xl mt-2" disabled={summaryLoading}>
                      <FiTrendingUp className="mr-2 h-4 w-4" /> Regenerate
                    </Button>
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
