'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Spinner } from '@/components/ui/spinner'
import { FiUsers, FiChevronRight, FiAlertCircle } from 'react-icons/fi'

export interface PipelineCandidate {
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

interface PipelineViewProps {
  candidates: PipelineCandidate[]
  onSelectCandidate: (c: PipelineCandidate) => void
  onStageAction: (candidateId: string, action: string) => void
  loadingActions: Record<string, boolean>
  actionErrors: Record<string, string>
}

const STAGES = [
  { key: 'sourced', label: 'Sourced', color: 'bg-blue-500', lightColor: 'bg-blue-50', textColor: 'text-blue-700', action: 'match', actionLabel: 'Match & Rank' },
  { key: 'matched', label: 'Matched', color: 'bg-purple-500', lightColor: 'bg-purple-50', textColor: 'text-purple-700', action: 'screen', actionLabel: 'Send Screening' },
  { key: 'screening', label: 'Screening', color: 'bg-yellow-500', lightColor: 'bg-yellow-50', textColor: 'text-yellow-700', action: 'schedule', actionLabel: 'Schedule Interview' },
  { key: 'interviewScheduled', label: 'Interview', color: 'bg-orange-500', lightColor: 'bg-orange-50', textColor: 'text-orange-700', action: 'analyze', actionLabel: 'Analyze Interview' },
  { key: 'interviewComplete', label: 'Evaluated', color: 'bg-teal-500', lightColor: 'bg-teal-50', textColor: 'text-teal-700', action: 'offer', actionLabel: 'Prepare Offer' },
  { key: 'offer', label: 'Offer', color: 'bg-green-500', lightColor: 'bg-green-50', textColor: 'text-green-700', action: null, actionLabel: '' },
  { key: 'hired', label: 'Hired', color: 'bg-emerald-600', lightColor: 'bg-emerald-50', textColor: 'text-emerald-700', action: null, actionLabel: '' },
]

function getScoreBadge(score: number | undefined) {
  if (score === undefined || score === null) return null
  const s = typeof score === 'number' ? score : 0
  let colorClass = 'bg-red-100 text-red-700'
  if (s >= 80) colorClass = 'bg-green-100 text-green-700'
  else if (s >= 60) colorClass = 'bg-yellow-100 text-yellow-700'
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${colorClass}`}>{s}%</span>
}

export default function PipelineView({
  candidates,
  onSelectCandidate,
  onStageAction,
  loadingActions,
  actionErrors,
}: PipelineViewProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Pipeline Board</h2>
        <p className="text-sm text-slate-500 mt-1">Drag-free Kanban view of your candidate pipeline</p>
      </div>

      <ScrollArea className="w-full">
        <div className="flex gap-3 pb-4 min-w-[1200px]">
          {STAGES.map((stage) => {
            const stageCandidates = candidates.filter((c) => c.stage === stage.key)
            return (
              <div key={stage.key} className="flex-1 min-w-[180px]">
                <div className={`flex items-center gap-2 mb-3 px-3 py-2 rounded-xl ${stage.lightColor}`}>
                  <div className={`w-2.5 h-2.5 rounded-full ${stage.color}`} />
                  <span className={`text-sm font-semibold ${stage.textColor}`}>{stage.label}</span>
                  <Badge variant="secondary" className="ml-auto text-xs rounded-lg">{stageCandidates.length}</Badge>
                </div>

                <div className="space-y-2 min-h-[100px]">
                  {stageCandidates.length === 0 && (
                    <div className="p-4 text-center border border-dashed border-slate-200 rounded-xl">
                      <p className="text-xs text-slate-400">No candidates</p>
                    </div>
                  )}

                  {stageCandidates.map((candidate) => (
                    <Card key={candidate.id} className="rounded-xl border-slate-200 hover:shadow-md transition-all duration-200 cursor-pointer" onClick={() => onSelectCandidate(candidate)}>
                      <CardContent className="p-3 space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium text-sm text-slate-900">{candidate.name}</p>
                            <p className="text-xs text-slate-500">{candidate.currentTitle ?? ''}</p>
                          </div>
                          <FiChevronRight className="h-3.5 w-3.5 text-slate-400 mt-1" />
                        </div>

                        {candidate.currentCompany && (
                          <p className="text-xs text-slate-500">{candidate.currentCompany}</p>
                        )}

                        <div className="flex items-center gap-1 flex-wrap">
                          {getScoreBadge(candidate.overallScore ?? candidate.relevanceScore)}
                          {candidate.location && <span className="text-xs text-slate-400">{candidate.location}</span>}
                        </div>

                        {stage.action && (
                          <div className="pt-1">
                            {loadingActions[`${candidate.id}-${stage.action}`] ? (
                              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                <Spinner className="h-3 w-3" />
                                <span>Processing...</span>
                              </div>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                className="w-full text-xs h-7 rounded-lg"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  onStageAction(candidate.id, stage.action as string)
                                }}
                              >
                                {stage.actionLabel}
                              </Button>
                            )}
                            {actionErrors[`${candidate.id}-${stage.action}`] && (
                              <div className="flex items-start gap-1 mt-1">
                                <FiAlertCircle className="h-3 w-3 text-red-500 mt-0.5 shrink-0" />
                                <p className="text-xs text-red-600">{actionErrors[`${candidate.id}-${stage.action}`]}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </ScrollArea>

      {candidates.length === 0 && (
        <Card className="rounded-xl border-slate-200">
          <CardContent className="p-8 text-center">
            <FiUsers className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No candidates in the pipeline yet. Source candidates from a job requisition to get started.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
