'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Spinner } from '@/components/ui/spinner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  FiSearch, FiUser, FiUsers, FiBriefcase, FiCalendar, FiMail, FiCheck, FiX, FiPlus,
  FiChevronRight, FiChevronDown, FiChevronLeft, FiBarChart2, FiTrendingUp, FiDollarSign,
  FiClock, FiAlertCircle, FiStar, FiTarget, FiAward, FiClipboard, FiFileText, FiMapPin,
  FiPhone, FiEdit, FiTrash2, FiRefreshCw, FiFilter, FiArrowRight, FiArrowLeft, FiHome,
  FiSettings, FiMenu, FiGrid, FiList, FiMessageSquare, FiThumbsUp, FiThumbsDown,
  FiExternalLink, FiBookmark, FiLayers, FiActivity
} from 'react-icons/fi'

import DashboardView from './sections/DashboardView'
import PipelineView from './sections/PipelineView'
import CandidateDetail from './sections/CandidateDetail'
import type { PipelineCandidate } from './sections/PipelineView'

// ============================================================
// AGENT IDS
// ============================================================
const AGENT_IDS = {
  sourcing: '69a0c80b3f9dfbc50f777806',
  matching: '69a0c80b72b5c63767f119c5',
  evaluation: '69a0c80ca7e3fd809475a66f',
  scheduler: '69a0c81f00a7cdf4d0cefb6e',
  analysis: '69a0c80d9ea4e06546b88df5',
  compensation: '69a0c80d6c9f74eb66e85701',
  pipeline: '69a0c80d3f9dfbc50f777808',
}

const AGENTS_INFO = [
  { id: AGENT_IDS.sourcing, name: 'Candidate Sourcing', purpose: 'Searches job boards to identify candidates' },
  { id: AGENT_IDS.matching, name: 'Candidate Matching', purpose: 'AI-powered ranking of candidates against JD' },
  { id: AGENT_IDS.evaluation, name: 'Candidate Evaluation', purpose: 'Generates screening questions and evaluates responses' },
  { id: AGENT_IDS.scheduler, name: 'Interview Scheduler', purpose: 'Schedules interviews via Google Calendar and Gmail' },
  { id: AGENT_IDS.analysis, name: 'Interview Analysis', purpose: 'Analyzes interview transcripts for evaluation' },
  { id: AGENT_IDS.compensation, name: 'Compensation Negotiation', purpose: 'Generates offer recommendations with market data' },
  { id: AGENT_IDS.pipeline, name: 'Pipeline Summary', purpose: 'Executive summary of hiring pipeline' },
]

// ============================================================
// TYPES
// ============================================================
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

interface PipelineSummaryData {
  executive_summary?: string
  total_open_roles?: number
  total_active_candidates?: number
  avg_time_to_hire_days?: number
  stage_metrics?: Array<{ stage: string; candidate_count: number; avg_days_in_stage: number; conversion_rate: number }>
  bottlenecks?: string[]
  urgent_items?: string[]
  recommendations?: string[]
}

type ViewType = 'dashboard' | 'requisition' | 'pipeline' | 'candidates' | 'interviews' | 'offers' | 'settings'

// ============================================================
// SAMPLE DATA
// ============================================================
function getSampleRequisitions(): Requisition[] {
  return [
    {
      id: 'req-1', title: 'Senior Software Engineer', department: 'Engineering', location: 'San Francisco, CA',
      salaryMin: 160000, salaryMax: 220000, description: 'We are looking for a senior software engineer to join our platform team...',
      requirements: 'React, TypeScript, Node.js, AWS, 5+ years experience', daysOpen: 14, recruiter: 'Sarah Chen',
      candidateCounts: { sourced: 12, matched: 8, screening: 4, interviewScheduled: 2, interviewComplete: 1, offer: 0, hired: 0 },
    },
    {
      id: 'req-2', title: 'Product Manager', department: 'Product', location: 'New York, NY',
      salaryMin: 140000, salaryMax: 190000, description: 'Lead product strategy for our B2B SaaS platform...',
      requirements: 'B2B SaaS, data analytics, 4+ years PM experience', daysOpen: 7, recruiter: 'Michael Park',
      candidateCounts: { sourced: 8, matched: 5, screening: 2, interviewScheduled: 1, interviewComplete: 0, offer: 0, hired: 0 },
    },
    {
      id: 'req-3', title: 'Data Scientist', department: 'Data', location: 'Remote',
      salaryMin: 150000, salaryMax: 210000, description: 'Build ML models for recommendation engine...',
      requirements: 'Python, TensorFlow, SQL, statistics, 3+ years ML experience', daysOpen: 21, recruiter: 'Sarah Chen',
      candidateCounts: { sourced: 15, matched: 10, screening: 6, interviewScheduled: 3, interviewComplete: 2, offer: 1, hired: 0 },
    },
  ]
}

function getSampleCandidates(): PipelineCandidate[] {
  return [
    {
      id: 'c-1', name: 'Alex Rivera', currentTitle: 'Senior Full-Stack Engineer', currentCompany: 'Stripe',
      location: 'San Francisco, CA', yearsExperience: 7, keySkills: ['React', 'TypeScript', 'Node.js', 'AWS', 'PostgreSQL'],
      relevanceScore: 92, overallScore: 88, skillsMatch: 90, experienceMatch: 85, culturalFit: 88,
      strengths: ['Strong distributed systems expertise', 'Excellent communication skills', 'Leadership experience'],
      gaps: ['Limited ML/AI experience'], matchReasoning: 'Excellent technical match with proven track record at scale.',
      summary: 'Experienced engineer with 7 years building high-scale SaaS platforms.',
      stage: 'matched', requisitionId: 'req-1',
    },
    {
      id: 'c-2', name: 'Jordan Kim', currentTitle: 'Software Engineer II', currentCompany: 'Google',
      location: 'Mountain View, CA', yearsExperience: 5, keySkills: ['React', 'Go', 'Kubernetes', 'GCP'],
      relevanceScore: 85, overallScore: 82, skillsMatch: 80, experienceMatch: 78, culturalFit: 90,
      strengths: ['Google-scale systems experience', 'Strong code quality focus'],
      gaps: ['Less AWS experience', 'More backend than full-stack'], matchReasoning: 'Solid candidate with transferable skills.',
      stage: 'sourced', requisitionId: 'req-1',
    },
    {
      id: 'c-3', name: 'Taylor Nguyen', currentTitle: 'Staff Engineer', currentCompany: 'Netflix',
      location: 'Los Angeles, CA', yearsExperience: 9, keySkills: ['Java', 'React', 'Microservices', 'AWS'],
      relevanceScore: 90, overallScore: 91, stage: 'interviewScheduled', requisitionId: 'req-1',
      interviewScheduled: { scheduled_time: '2026-03-05 10:00 AM PST', meeting_link: 'https://meet.google.com/abc-defg-hij', interview_duration: '60 minutes', email_sent: true, summary: 'Technical round with senior engineering panel' },
    },
    {
      id: 'c-4', name: 'Casey Johnson', currentTitle: 'Senior Product Manager', currentCompany: 'Airbnb',
      location: 'New York, NY', yearsExperience: 6, keySkills: ['Product Strategy', 'Data Analytics', 'Agile', 'B2B SaaS'],
      relevanceScore: 88, overallScore: 86, stage: 'screening', requisitionId: 'req-2',
      screeningQuestions: [
        { id: 1, question: 'Describe a time you drove product strategy for a B2B platform.', category: 'Experience', difficulty: 'Medium', evaluates: 'Product strategy experience' },
        { id: 2, question: 'How do you prioritize features using data?', category: 'Technical', difficulty: 'Medium', evaluates: 'Data-driven decision making' },
      ],
    },
    {
      id: 'c-5', name: 'Morgan Lee', currentTitle: 'ML Engineer', currentCompany: 'Meta',
      location: 'Remote', yearsExperience: 5, keySkills: ['Python', 'TensorFlow', 'PyTorch', 'SQL', 'Recommendation Systems'],
      relevanceScore: 95, overallScore: 93, stage: 'interviewComplete', requisitionId: 'req-3',
      interviewAnalysis: {
        competency_scores: { technical_skills: 9, problem_solving: 8, communication: 7, leadership: 6, cultural_fit: 8 },
        strengths: ['Deep ML expertise', 'Published research in recommendation systems', 'Strong problem-solving'],
        concerns: ['Communication could be more concise', 'Limited people management experience'],
        overall_score: 8, recommendation: 'hire',
        recommendation_reasoning: 'Strong technical candidate with proven ML expertise. Communication is adequate but could improve. Recommend for hire with mentoring support.',
        follow_up_questions: ['How would you scale the recommendation model to 100M users?', 'Describe your approach to A/B testing ML models.'],
      },
    },
  ]
}

// ============================================================
// MARKDOWN RENDERER
// ============================================================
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

function formatCurrency(val: number | string | undefined) {
  if (val === undefined || val === null) return '-'
  const num = typeof val === 'string' ? parseFloat(val.replace(/[^0-9.]/g, '')) : val
  if (isNaN(num)) return String(val)
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(num)
}

// ============================================================
// ERROR BOUNDARY
// ============================================================
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-white text-slate-900">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-slate-500 mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// REQUISITION FORM (inline component)
// ============================================================
function RequisitionForm({
  requisition,
  onSave,
  onCancel,
  candidates,
  onSourceCandidates,
  sourcingLoading,
  sourcingError,
}: {
  requisition: Requisition | null
  onSave: (r: Requisition) => void
  onCancel: () => void
  candidates: PipelineCandidate[]
  onSourceCandidates: (reqId: string, title: string, desc: string, reqs: string) => void
  sourcingLoading: boolean
  sourcingError: string | null
}) {
  const [form, setForm] = useState({
    title: requisition?.title ?? '',
    department: requisition?.department ?? '',
    location: requisition?.location ?? '',
    salaryMin: requisition?.salaryMin ?? 100000,
    salaryMax: requisition?.salaryMax ?? 200000,
    description: requisition?.description ?? '',
    requirements: requisition?.requirements ?? '',
    recruiter: requisition?.recruiter ?? '',
  })

  const reqCandidates = candidates.filter((c) => c.requisitionId === requisition?.id)

  const handleSave = () => {
    const req: Requisition = {
      id: requisition?.id ?? `req-${Date.now()}`,
      title: form.title || 'Untitled Role',
      department: form.department || 'General',
      location: form.location || 'Remote',
      salaryMin: form.salaryMin,
      salaryMax: form.salaryMax,
      description: form.description,
      requirements: form.requirements,
      daysOpen: requisition?.daysOpen ?? 0,
      recruiter: form.recruiter || 'Unassigned',
      candidateCounts: requisition?.candidateCounts ?? { sourced: 0, matched: 0, screening: 0, interviewScheduled: 0, interviewComplete: 0, offer: 0, hired: 0 },
    }
    onSave(req)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={onCancel} className="text-slate-500 -ml-2">
            <FiArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">{requisition ? 'Edit Requisition' : 'New Requisition'}</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card className="rounded-xl border-slate-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Job Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="title" className="text-sm">Job Title *</Label>
                  <Input id="title" placeholder="e.g., Senior Software Engineer" value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} className="rounded-lg" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="department" className="text-sm">Department</Label>
                  <Input id="department" placeholder="e.g., Engineering" value={form.department} onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))} className="rounded-lg" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="location" className="text-sm">Location</Label>
                  <Input id="location" placeholder="e.g., San Francisco, CA" value={form.location} onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))} className="rounded-lg" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="recruiter" className="text-sm">Recruiter</Label>
                  <Input id="recruiter" placeholder="Assigned recruiter" value={form.recruiter} onChange={(e) => setForm((prev) => ({ ...prev, recruiter: e.target.value }))} className="rounded-lg" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="salaryMin" className="text-sm">Salary Range Min ($)</Label>
                  <Input id="salaryMin" type="number" value={form.salaryMin} onChange={(e) => setForm((prev) => ({ ...prev, salaryMin: parseInt(e.target.value) || 0 }))} className="rounded-lg" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="salaryMax" className="text-sm">Salary Range Max ($)</Label>
                  <Input id="salaryMax" type="number" value={form.salaryMax} onChange={(e) => setForm((prev) => ({ ...prev, salaryMax: parseInt(e.target.value) || 0 }))} className="rounded-lg" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="description" className="text-sm">Job Description *</Label>
                <Textarea id="description" placeholder="Describe the role, responsibilities, and what the team does..." value={form.description} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} rows={5} className="rounded-lg" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="requirements" className="text-sm">Requirements *</Label>
                <Textarea id="requirements" placeholder="List key skills, experience, and qualifications..." value={form.requirements} onChange={(e) => setForm((prev) => ({ ...prev, requirements: e.target.value }))} rows={4} className="rounded-lg" />
              </div>
              <div className="flex gap-3">
                <Button onClick={handleSave} className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl">
                  <FiCheck className="mr-2 h-4 w-4" /> Save Requisition
                </Button>
                <Button onClick={() => {
                  if (!form.title || !form.description) return
                  const id = requisition?.id ?? `req-${Date.now()}`
                  handleSave()
                  onSourceCandidates(id, form.title, form.description, form.requirements)
                }} disabled={sourcingLoading || !form.title || !form.description} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl">
                  {sourcingLoading ? <><Spinner className="mr-2 h-4 w-4" /> Sourcing...</> : <><FiSearch className="mr-2 h-4 w-4" /> Source Candidates</>}
                </Button>
              </div>
              {sourcingError && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
                  <FiAlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-red-700">{sourcingError}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="rounded-xl border-slate-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2"><FiUsers className="h-4 w-4" /> Sourced Candidates</CardTitle>
            </CardHeader>
            <CardContent>
              {reqCandidates.length === 0 ? (
                <div className="text-center py-6">
                  <FiUsers className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-slate-500">No candidates sourced yet. Fill in the job details and click &quot;Source Candidates&quot;.</p>
                </div>
              ) : (
                <ScrollArea className="max-h-[400px]">
                  <div className="space-y-2">
                    {reqCandidates.map((cand) => (
                      <div key={cand.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg">
                        <div>
                          <p className="text-sm font-medium text-slate-900">{cand.name}</p>
                          <p className="text-xs text-slate-500">{cand.currentTitle ?? ''} {cand.currentCompany ? `at ${cand.currentCompany}` : ''}</p>
                        </div>
                        {(cand.relevanceScore ?? 0) > 0 && (
                          <Badge variant="secondary" className="rounded-lg text-xs">{cand.relevanceScore}%</Badge>
                        )}
                      </div>
                    ))}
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

// ============================================================
// INTERVIEW SCHEDULER FORM
// ============================================================
function InterviewSchedulerForm({
  candidates,
  onSchedule,
  loading,
  error,
  result,
}: {
  candidates: PipelineCandidate[]
  onSchedule: (data: { candidateName: string; candidateEmail: string; interviewerEmails: string; dateStart: string; dateEnd: string; duration: string; interviewType: string }) => void
  loading: boolean
  error: string | null
  result: { status?: string; scheduled_time?: string; meeting_link?: string; interview_duration?: string; email_sent?: boolean; summary?: string; candidate_name?: string } | null
}) {
  const [form, setForm] = useState({
    candidateName: '', candidateEmail: '', interviewerEmails: '', dateStart: '', dateEnd: '', duration: '60', interviewType: 'Technical',
  })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Interview Scheduler</h2>
        <p className="text-sm text-slate-500 mt-1">Schedule interviews with Google Calendar and email invitations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-xl border-slate-200">
          <CardHeader className="pb-3"><CardTitle className="text-base">Schedule Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm">Candidate Name *</Label>
              <Input placeholder="Full name" value={form.candidateName} onChange={(e) => setForm((prev) => ({ ...prev, candidateName: e.target.value }))} className="rounded-lg" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Candidate Email *</Label>
              <Input type="email" placeholder="candidate@example.com" value={form.candidateEmail} onChange={(e) => setForm((prev) => ({ ...prev, candidateEmail: e.target.value }))} className="rounded-lg" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Interviewer Email(s) *</Label>
              <Input placeholder="interviewer@company.com, manager@company.com" value={form.interviewerEmails} onChange={(e) => setForm((prev) => ({ ...prev, interviewerEmails: e.target.value }))} className="rounded-lg" />
              <p className="text-xs text-slate-400">Comma-separated for multiple interviewers</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm">Preferred Start Date *</Label>
                <Input type="date" value={form.dateStart} onChange={(e) => setForm((prev) => ({ ...prev, dateStart: e.target.value }))} className="rounded-lg" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Preferred End Date *</Label>
                <Input type="date" value={form.dateEnd} onChange={(e) => setForm((prev) => ({ ...prev, dateEnd: e.target.value }))} className="rounded-lg" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm">Duration</Label>
                <Select value={form.duration} onValueChange={(val) => setForm((prev) => ({ ...prev, duration: val }))}>
                  <SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="45">45 minutes</SelectItem>
                    <SelectItem value="60">60 minutes</SelectItem>
                    <SelectItem value="90">90 minutes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Interview Type</Label>
                <Select value={form.interviewType} onValueChange={(val) => setForm((prev) => ({ ...prev, interviewType: val }))}>
                  <SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Technical">Technical</SelectItem>
                    <SelectItem value="Behavioral">Behavioral</SelectItem>
                    <SelectItem value="Culture Fit">Culture Fit</SelectItem>
                    <SelectItem value="Final Round">Final Round</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={() => onSchedule(form)} disabled={loading || !form.candidateName || !form.candidateEmail || !form.interviewerEmails || !form.dateStart || !form.dateEnd} className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl">
              {loading ? <><Spinner className="mr-2 h-4 w-4" /> Scheduling...</> : <><FiCalendar className="mr-2 h-4 w-4" /> Schedule Interview</>}
            </Button>
            {error && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
                <FiAlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          {result && (
            <Card className="rounded-xl border-slate-200 border-green-200 bg-green-50/50">
              <CardHeader className="pb-3"><CardTitle className="text-base text-green-700 flex items-center gap-2"><FiCheck className="h-4 w-4" /> Interview Scheduled</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-slate-500">Candidate:</span> <span className="font-medium">{result.candidate_name ?? form.candidateName}</span></div>
                  <div><span className="text-slate-500">Status:</span> <Badge variant="secondary" className="rounded-lg text-xs">{result.status ?? 'Scheduled'}</Badge></div>
                  <div><span className="text-slate-500">Time:</span> <span className="font-medium">{result.scheduled_time ?? '-'}</span></div>
                  <div><span className="text-slate-500">Duration:</span> <span className="font-medium">{result.interview_duration ?? '-'}</span></div>
                </div>
                {result.meeting_link && (
                  <a href={result.meeting_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline"><FiExternalLink className="h-3.5 w-3.5" /> Meeting Link</a>
                )}
                {result.email_sent && <Badge variant="secondary" className="rounded-lg text-xs"><FiMail className="mr-1 h-3 w-3" /> Invitations Sent</Badge>}
                {result.summary && <div className="mt-2">{renderMarkdown(result.summary)}</div>}
              </CardContent>
            </Card>
          )}

          <Card className="rounded-xl border-slate-200">
            <CardHeader className="pb-3"><CardTitle className="text-base">Candidates Ready for Interview</CardTitle></CardHeader>
            <CardContent>
              {candidates.filter((c) => c.stage === 'screening' || c.stage === 'matched').length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">No candidates ready for scheduling.</p>
              ) : (
                <ScrollArea className="max-h-[300px]">
                  <div className="space-y-2">
                    {candidates.filter((c) => c.stage === 'screening' || c.stage === 'matched').map((cand) => (
                      <div key={cand.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => setForm((prev) => ({ ...prev, candidateName: cand.name }))}>
                        <div>
                          <p className="text-sm font-medium text-slate-900">{cand.name}</p>
                          <p className="text-xs text-slate-500">{cand.currentTitle ?? ''}</p>
                        </div>
                        <Badge variant="outline" className="rounded-lg text-xs capitalize">{cand.stage}</Badge>
                      </div>
                    ))}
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

// ============================================================
// COMPENSATION / OFFERS VIEW
// ============================================================
function OffersView({
  onGenerateOffer,
  loading,
  error,
  result,
}: {
  onGenerateOffer: (data: { roleTitle: string; level: string; location: string; budgetMin: number; budgetMax: number; currentComp: string; expectations: string }) => void
  loading: boolean
  error: string | null
  result: {
    role_title?: string; recommended_base?: number; recommended_bonus?: string; recommended_equity?: string;
    total_compensation?: string; market_benchmarks?: { p25: number; p50: number; p75: number; p90: number };
    budget_range?: { min: number; max: number }; negotiation_strategy?: { target_offer: number; walk_away_point: number; counter_offer_tactics: string[] };
    justification?: string
  } | null
}) {
  const [form, setForm] = useState({
    roleTitle: '', level: 'Senior', location: '', budgetMin: 120000, budgetMax: 200000, currentComp: '', expectations: '',
  })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Compensation & Offers</h2>
        <p className="text-sm text-slate-500 mt-1">Generate AI-powered offer recommendations with market benchmarking</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-xl border-slate-200">
          <CardHeader className="pb-3"><CardTitle className="text-base">Offer Parameters</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm">Role Title *</Label>
              <Input placeholder="e.g., Senior Software Engineer" value={form.roleTitle} onChange={(e) => setForm((prev) => ({ ...prev, roleTitle: e.target.value }))} className="rounded-lg" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm">Seniority Level</Label>
                <Select value={form.level} onValueChange={(val) => setForm((prev) => ({ ...prev, level: val }))}>
                  <SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['Junior', 'Mid', 'Senior', 'Staff', 'Principal', 'Director', 'VP'].map((l) => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Location</Label>
                <Input placeholder="e.g., San Francisco, CA" value={form.location} onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))} className="rounded-lg" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm">Budget Min ($)</Label>
                <Input type="number" value={form.budgetMin} onChange={(e) => setForm((prev) => ({ ...prev, budgetMin: parseInt(e.target.value) || 0 }))} className="rounded-lg" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Budget Max ($)</Label>
                <Input type="number" value={form.budgetMax} onChange={(e) => setForm((prev) => ({ ...prev, budgetMax: parseInt(e.target.value) || 0 }))} className="rounded-lg" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Candidate Current Compensation (optional)</Label>
              <Input placeholder="e.g., 150000" value={form.currentComp} onChange={(e) => setForm((prev) => ({ ...prev, currentComp: e.target.value }))} className="rounded-lg" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Candidate Expectations (optional)</Label>
              <Input placeholder="e.g., 180000" value={form.expectations} onChange={(e) => setForm((prev) => ({ ...prev, expectations: e.target.value }))} className="rounded-lg" />
            </div>
            <Button onClick={() => onGenerateOffer(form)} disabled={loading || !form.roleTitle} className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl">
              {loading ? <><Spinner className="mr-2 h-4 w-4" /> Generating...</> : <><FiDollarSign className="mr-2 h-4 w-4" /> Generate Offer Recommendation</>}
            </Button>
            {error && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
                <FiAlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          {!result && !loading && (
            <Card className="rounded-xl border-slate-200">
              <CardContent className="p-8 text-center">
                <FiDollarSign className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">Fill in the offer parameters and generate a recommendation to see market benchmarks and negotiation strategy.</p>
              </CardContent>
            </Card>
          )}

          {result && (
            <>
              <Card className="rounded-xl border-slate-200">
                <CardHeader className="pb-3"><CardTitle className="text-base">Compensation Recommendation</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-slate-50 rounded-xl text-center">
                      <p className="text-lg font-semibold text-slate-900">{formatCurrency(result.recommended_base)}</p>
                      <p className="text-xs text-slate-500">Base Salary</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl text-center">
                      <p className="text-lg font-semibold text-slate-900">{result.recommended_bonus ?? '-'}</p>
                      <p className="text-xs text-slate-500">Bonus</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl text-center">
                      <p className="text-lg font-semibold text-slate-900">{result.recommended_equity ?? '-'}</p>
                      <p className="text-xs text-slate-500">Equity</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-xl text-center">
                      <p className="text-lg font-semibold text-green-700">{result.total_compensation ?? '-'}</p>
                      <p className="text-xs text-green-600">Total Comp</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {result.market_benchmarks && (
                <Card className="rounded-xl border-slate-200">
                  <CardHeader className="pb-3"><CardTitle className="text-base">Market Benchmarks</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {(['p25', 'p50', 'p75', 'p90'] as const).map((pct) => {
                      const val = result.market_benchmarks?.[pct] ?? 0
                      const maxVal = result.market_benchmarks?.p90 ?? 1
                      const barWidth = maxVal > 0 ? (val / maxVal) * 100 : 0
                      return (
                        <div key={pct} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600 uppercase">{pct}</span>
                            <span className="font-medium text-slate-900">{formatCurrency(val)}</span>
                          </div>
                          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-slate-500" style={{ width: `${barWidth}%` }} />
                          </div>
                        </div>
                      )
                    })}
                  </CardContent>
                </Card>
              )}

              {result.negotiation_strategy && (
                <Card className="rounded-xl border-slate-200">
                  <CardHeader className="pb-3"><CardTitle className="text-base">Negotiation Strategy</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-blue-50 rounded-xl">
                        <p className="text-xs text-blue-600 mb-1">Target Offer</p>
                        <p className="text-lg font-semibold text-blue-800">{formatCurrency(result.negotiation_strategy.target_offer)}</p>
                      </div>
                      <div className="p-3 bg-red-50 rounded-xl">
                        <p className="text-xs text-red-600 mb-1">Walk-away Point</p>
                        <p className="text-lg font-semibold text-red-800">{formatCurrency(result.negotiation_strategy.walk_away_point)}</p>
                      </div>
                    </div>
                    {Array.isArray(result.negotiation_strategy.counter_offer_tactics) && result.negotiation_strategy.counter_offer_tactics.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase mb-2">Counter-Offer Tactics</p>
                        <ul className="space-y-1">
                          {result.negotiation_strategy.counter_offer_tactics.map((t, i) => (
                            <li key={i} className="text-sm text-slate-700 flex items-start gap-2"><FiTarget className="h-3.5 w-3.5 text-slate-400 mt-0.5 shrink-0" /> {t}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {result.justification && (
                <Card className="rounded-xl border-slate-200">
                  <CardHeader className="pb-3"><CardTitle className="text-base">Justification</CardTitle></CardHeader>
                  <CardContent>{renderMarkdown(result.justification)}</CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// ============================================================
// INTERVIEW ANALYSIS FORM (for candidates view)
// ============================================================
function InterviewAnalysisForm({
  candidates,
  onAnalyze,
  loading,
  error,
}: {
  candidates: PipelineCandidate[]
  onAnalyze: (candidateId: string, candidateName: string, notes: string, requirements: string) => void
  loading: boolean
  error: string | null
}) {
  const [selectedCandidateId, setSelectedCandidateId] = useState('')
  const [notes, setNotes] = useState('')
  const [requirements, setRequirements] = useState('')

  const eligibleCandidates = candidates.filter((c) => c.stage === 'interviewScheduled' || c.stage === 'interviewComplete')
  const selectedCandidate = candidates.find((c) => c.id === selectedCandidateId)

  return (
    <Card className="rounded-xl border-slate-200">
      <CardHeader className="pb-3"><CardTitle className="text-base">Analyze Interview</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-sm">Select Candidate *</Label>
          <Select value={selectedCandidateId} onValueChange={setSelectedCandidateId}>
            <SelectTrigger className="rounded-lg"><SelectValue placeholder="Choose a candidate" /></SelectTrigger>
            <SelectContent>
              {eligibleCandidates.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name} - {c.currentTitle ?? 'Candidate'}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm">Interview Notes / Transcript *</Label>
          <Textarea placeholder="Paste interview notes, feedback from interviewers, or transcript..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={6} className="rounded-lg" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm">Job Requirements (for evaluation context)</Label>
          <Textarea placeholder="Key requirements for this role..." value={requirements} onChange={(e) => setRequirements(e.target.value)} rows={3} className="rounded-lg" />
        </div>
        <Button onClick={() => {
          if (selectedCandidate) onAnalyze(selectedCandidate.id, selectedCandidate.name, notes, requirements)
        }} disabled={loading || !selectedCandidateId || !notes} className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl">
          {loading ? <><Spinner className="mr-2 h-4 w-4" /> Analyzing...</> : <><FiBarChart2 className="mr-2 h-4 w-4" /> Analyze Interview</>}
        </Button>
        {error && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
            <FiAlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ============================================================
// MAIN PAGE
// ============================================================
export default function Page() {
  // Navigation
  const [activeView, setActiveView] = useState<ViewType>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [sampleMode, setSampleMode] = useState(false)

  // Data state
  const [requisitions, setRequisitions] = useState<Requisition[]>([])
  const [candidates, setCandidates] = useState<PipelineCandidate[]>([])
  const [selectedRequisition, setSelectedRequisition] = useState<Requisition | null>(null)
  const [selectedCandidate, setSelectedCandidate] = useState<PipelineCandidate | null>(null)
  const [pipelineSummary, setPipelineSummary] = useState<PipelineSummaryData | null>(null)

  // Loading and error states
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({})
  const [errorStates, setErrorStates] = useState<Record<string, string>>({})

  // Agent results
  const [schedulerResult, setSchedulerResult] = useState<any>(null)
  const [compResult, setCompResult] = useState<any>(null)
  const [pipelineLoadingActions, setPipelineLoadingActions] = useState<Record<string, boolean>>({})
  const [pipelineActionErrors, setPipelineActionErrors] = useState<Record<string, string>>({})

  // Sample data toggle
  const handleSampleToggle = useCallback((checked: boolean) => {
    setSampleMode(checked)
    if (checked) {
      setRequisitions(getSampleRequisitions())
      setCandidates(getSampleCandidates())
      setPipelineSummary({
        executive_summary: 'The hiring pipeline is performing well with 3 active requisitions and 5 candidates across various stages. The Data Scientist role has the strongest pipeline with a candidate in the offer stage.',
        total_open_roles: 3, total_active_candidates: 5, avg_time_to_hire_days: 32,
        stage_metrics: [
          { stage: 'Sourced', candidate_count: 1, avg_days_in_stage: 3, conversion_rate: 85 },
          { stage: 'Matched', candidate_count: 1, avg_days_in_stage: 5, conversion_rate: 70 },
          { stage: 'Screening', candidate_count: 1, avg_days_in_stage: 7, conversion_rate: 65 },
          { stage: 'Interview', candidate_count: 1, avg_days_in_stage: 4, conversion_rate: 75 },
          { stage: 'Evaluated', candidate_count: 1, avg_days_in_stage: 2, conversion_rate: 80 },
        ],
        bottlenecks: ['Screening stage has longest dwell time (7 days avg)', 'Product Manager role has fewer sourced candidates'],
        urgent_items: ['Morgan Lee interview evaluation pending decision', 'Taylor Nguyen interview scheduled for next week'],
        recommendations: ['Increase sourcing efforts for Product Manager role', 'Consider fast-tracking Morgan Lee to offer stage', 'Add more interviewers for Senior Engineer role'],
      })
    } else {
      setRequisitions([])
      setCandidates([])
      setPipelineSummary(null)
      setSchedulerResult(null)
      setCompResult(null)
    }
  }, [])

  // ============================================================
  // AGENT CALL HANDLERS
  // ============================================================

  // 1. Source Candidates
  const handleSourceCandidates = useCallback(async (reqId: string, title: string, description: string, requirements: string) => {
    setLoadingStates((prev) => ({ ...prev, sourcing: true }))
    setErrorStates((prev) => ({ ...prev, sourcing: '' }))
    setActiveAgentId(AGENT_IDS.sourcing)

    const message = `Source candidates for the following role:\n\nJob Title: ${title}\n\nDescription: ${description}\n\nRequirements: ${requirements}`
    const result = await callAIAgent(message, AGENT_IDS.sourcing)

    if (result.success) {
      const data = result?.response?.result
      const rawCandidates = Array.isArray(data?.candidates) ? data.candidates : []
      const newCandidates: PipelineCandidate[] = rawCandidates.map((c: any, idx: number) => ({
        id: `${reqId}-c-${Date.now()}-${idx}`,
        name: c?.name ?? 'Unknown',
        currentTitle: c?.current_title ?? '',
        currentCompany: c?.current_company ?? '',
        location: c?.location ?? '',
        yearsExperience: c?.years_experience ?? 0,
        keySkills: Array.isArray(c?.key_skills) ? c.key_skills : [],
        relevanceScore: c?.relevance_score ?? 0,
        summary: c?.summary ?? '',
        stage: 'sourced',
        requisitionId: reqId,
      }))
      setCandidates((prev) => [...prev.filter((c) => !(c.requisitionId === reqId && c.stage === 'sourced')), ...newCandidates])
      // Update requisition counts
      setRequisitions((prev) => prev.map((r) => r.id === reqId ? { ...r, candidateCounts: { ...r.candidateCounts, sourced: newCandidates.length } } : r))
    } else {
      setErrorStates((prev) => ({ ...prev, sourcing: result?.error ?? 'Failed to source candidates' }))
    }

    setLoadingStates((prev) => ({ ...prev, sourcing: false }))
    setActiveAgentId(null)
  }, [])

  // 2. Match & Rank
  const handleMatchCandidates = useCallback(async (candidateId: string) => {
    const candidate = candidates.find((c) => c.id === candidateId)
    if (!candidate) return
    const req = requisitions.find((r) => r.id === candidate.requisitionId)

    setPipelineLoadingActions((prev) => ({ ...prev, [`${candidateId}-match`]: true }))
    setPipelineActionErrors((prev) => ({ ...prev, [`${candidateId}-match`]: '' }))
    setActiveAgentId(AGENT_IDS.matching)

    const sourcedCandidates = candidates.filter((c) => c.requisitionId === candidate.requisitionId && (c.stage === 'sourced' || c.id === candidateId))
    const candidateProfiles = sourcedCandidates.map((c) => `Name: ${c.name}, Title: ${c.currentTitle ?? ''}, Company: ${c.currentCompany ?? ''}, Skills: ${Array.isArray(c.keySkills) ? c.keySkills.join(', ') : ''}, Experience: ${c.yearsExperience ?? 0} years`).join('\n')
    const message = `Match and rank the following candidates against this job:\n\nJob: ${req?.title ?? 'Unknown'}\nDescription: ${req?.description ?? ''}\nRequirements: ${req?.requirements ?? ''}\n\nCandidates:\n${candidateProfiles}`

    const result = await callAIAgent(message, AGENT_IDS.matching)

    if (result.success) {
      const data = result?.response?.result
      const ranked = Array.isArray(data?.ranked_candidates) ? data.ranked_candidates : []
      setCandidates((prev) => prev.map((c) => {
        if (c.requisitionId !== candidate.requisitionId || (c.stage !== 'sourced' && c.id !== candidateId)) return c
        const matchData = ranked.find((r: any) => r?.name?.toLowerCase() === c.name?.toLowerCase())
        if (matchData) {
          return {
            ...c,
            stage: 'matched',
            overallScore: matchData.overall_score ?? c.overallScore,
            skillsMatch: matchData.skills_match,
            experienceMatch: matchData.experience_match,
            culturalFit: matchData.cultural_fit,
            strengths: Array.isArray(matchData.strengths) ? matchData.strengths : c.strengths,
            gaps: Array.isArray(matchData.gaps) ? matchData.gaps : c.gaps,
            matchReasoning: matchData.reasoning ?? '',
          }
        }
        return { ...c, stage: 'matched' }
      }))
    } else {
      setPipelineActionErrors((prev) => ({ ...prev, [`${candidateId}-match`]: result?.error ?? 'Matching failed' }))
    }

    setPipelineLoadingActions((prev) => ({ ...prev, [`${candidateId}-match`]: false }))
    setActiveAgentId(null)
  }, [candidates, requisitions])

  // 3. Send Screening
  const handleScreenCandidate = useCallback(async (candidateId: string) => {
    const candidate = candidates.find((c) => c.id === candidateId)
    if (!candidate) return
    const req = requisitions.find((r) => r.id === candidate.requisitionId)

    setPipelineLoadingActions((prev) => ({ ...prev, [`${candidateId}-screen`]: true }))
    setPipelineActionErrors((prev) => ({ ...prev, [`${candidateId}-screen`]: '' }))
    setActiveAgentId(AGENT_IDS.evaluation)

    const message = `Generate screening assessment questions for candidate ${candidate.name} for the role of ${req?.title ?? 'Unknown'}.\n\nJob Description: ${req?.description ?? ''}\nRequirements: ${req?.requirements ?? ''}\n\nCandidate Profile:\nCurrent Title: ${candidate.currentTitle ?? ''}\nCompany: ${candidate.currentCompany ?? ''}\nSkills: ${Array.isArray(candidate.keySkills) ? candidate.keySkills.join(', ') : ''}\nExperience: ${candidate.yearsExperience ?? 0} years`

    const result = await callAIAgent(message, AGENT_IDS.evaluation)

    if (result.success) {
      const data = result?.response?.result
      setCandidates((prev) => prev.map((c) => c.id === candidateId ? {
        ...c,
        stage: 'screening',
        screeningQuestions: Array.isArray(data?.questions) ? data.questions : [],
        screeningEvaluations: Array.isArray(data?.evaluations) ? data.evaluations : [],
        overallSuitabilityScore: data?.overall_suitability_score,
        screeningRecommendation: data?.recommendation,
        screeningReasoning: data?.recommendation_reasoning,
      } : c))
    } else {
      setPipelineActionErrors((prev) => ({ ...prev, [`${candidateId}-screen`]: result?.error ?? 'Screening failed' }))
    }

    setPipelineLoadingActions((prev) => ({ ...prev, [`${candidateId}-screen`]: false }))
    setActiveAgentId(null)
  }, [candidates, requisitions])

  // 4. Schedule Interview (from pipeline)
  const handleScheduleFromPipeline = useCallback(async (candidateId: string) => {
    setActiveView('interviews')
    const candidate = candidates.find((c) => c.id === candidateId)
    if (candidate) {
      setSelectedCandidate(candidate)
    }
  }, [candidates])

  // 4b. Schedule Interview (from form)
  const handleScheduleInterview = useCallback(async (data: { candidateName: string; candidateEmail: string; interviewerEmails: string; dateStart: string; dateEnd: string; duration: string; interviewType: string }) => {
    setLoadingStates((prev) => ({ ...prev, scheduler: true }))
    setErrorStates((prev) => ({ ...prev, scheduler: '' }))
    setActiveAgentId(AGENT_IDS.scheduler)
    setSchedulerResult(null)

    const message = `Schedule an interview for candidate ${data.candidateName} (email: ${data.candidateEmail}).\nInterviewers: ${data.interviewerEmails}\nPreferred dates: ${data.dateStart} to ${data.dateEnd}\nDuration: ${data.duration} minutes\nInterview type: ${data.interviewType}\nPlease check calendar availability, create a calendar event with Google Meet, and send email invitations.`

    const result = await callAIAgent(message, AGENT_IDS.scheduler)

    if (result.success) {
      const rData = result?.response?.result
      setSchedulerResult(rData)
      // Move candidate to interviewScheduled
      setCandidates((prev) => prev.map((c) => c.name.toLowerCase() === data.candidateName.toLowerCase() ? {
        ...c,
        stage: 'interviewScheduled',
        interviewScheduled: {
          scheduled_time: rData?.scheduled_time ?? '',
          meeting_link: rData?.meeting_link ?? '',
          interview_duration: rData?.interview_duration ?? `${data.duration} minutes`,
          email_sent: rData?.email_sent ?? false,
          summary: rData?.summary ?? '',
        },
      } : c))
    } else {
      setErrorStates((prev) => ({ ...prev, scheduler: result?.error ?? 'Scheduling failed' }))
    }

    setLoadingStates((prev) => ({ ...prev, scheduler: false }))
    setActiveAgentId(null)
  }, [])

  // 5. Analyze Interview
  const handleAnalyzeInterview = useCallback(async (candidateId: string, candidateName: string, notes: string, requirements: string) => {
    setLoadingStates((prev) => ({ ...prev, analysis: true }))
    setErrorStates((prev) => ({ ...prev, analysis: '' }))
    setActiveAgentId(AGENT_IDS.analysis)

    const message = `Analyze the following interview for candidate ${candidateName}.\n\nInterview Notes/Transcript:\n${notes}\n\nJob Requirements:\n${requirements}`

    const result = await callAIAgent(message, AGENT_IDS.analysis)

    if (result.success) {
      const data = result?.response?.result
      setCandidates((prev) => prev.map((c) => c.id === candidateId ? {
        ...c,
        stage: 'interviewComplete',
        interviewAnalysis: {
          competency_scores: data?.competency_scores ?? undefined,
          strengths: Array.isArray(data?.strengths) ? data.strengths : [],
          concerns: Array.isArray(data?.concerns) ? data.concerns : [],
          overall_score: data?.overall_score,
          recommendation: data?.recommendation,
          recommendation_reasoning: data?.recommendation_reasoning,
          follow_up_questions: Array.isArray(data?.follow_up_questions) ? data.follow_up_questions : [],
        },
      } : c))
    } else {
      setErrorStates((prev) => ({ ...prev, analysis: result?.error ?? 'Analysis failed' }))
    }

    setLoadingStates((prev) => ({ ...prev, analysis: false }))
    setActiveAgentId(null)
  }, [])

  // 5b. Analyze from pipeline
  const handleAnalyzeFromPipeline = useCallback(async (candidateId: string) => {
    setActiveView('candidates')
    const candidate = candidates.find((c) => c.id === candidateId)
    if (candidate) setSelectedCandidate(candidate)
  }, [candidates])

  // 6. Prepare Offer from pipeline
  const handleOfferFromPipeline = useCallback(async (candidateId: string) => {
    setActiveView('offers')
    const candidate = candidates.find((c) => c.id === candidateId)
    if (candidate) setSelectedCandidate(candidate)
  }, [candidates])

  // 6b. Generate Compensation
  const handleGenerateOffer = useCallback(async (data: { roleTitle: string; level: string; location: string; budgetMin: number; budgetMax: number; currentComp: string; expectations: string }) => {
    setLoadingStates((prev) => ({ ...prev, compensation: true }))
    setErrorStates((prev) => ({ ...prev, compensation: '' }))
    setActiveAgentId(AGENT_IDS.compensation)
    setCompResult(null)

    let message = `Generate a compensation offer recommendation for the role of ${data.roleTitle} at ${data.level} level in ${data.location || 'Remote'}.\nBudget range: $${data.budgetMin} - $${data.budgetMax}`
    if (data.currentComp) message += `\nCandidate current compensation: $${data.currentComp}`
    if (data.expectations) message += `\nCandidate expectations: $${data.expectations}`
    message += '\nPlease benchmark against market data and provide a negotiation strategy.'

    const result = await callAIAgent(message, AGENT_IDS.compensation)

    if (result.success) {
      setCompResult(result?.response?.result ?? null)
    } else {
      setErrorStates((prev) => ({ ...prev, compensation: result?.error ?? 'Compensation generation failed' }))
    }

    setLoadingStates((prev) => ({ ...prev, compensation: false }))
    setActiveAgentId(null)
  }, [])

  // 7. Pipeline Summary
  const handleGenerateSummary = useCallback(async () => {
    setLoadingStates((prev) => ({ ...prev, pipeline: true }))
    setErrorStates((prev) => ({ ...prev, pipeline: '' }))
    setActiveAgentId(AGENT_IDS.pipeline)

    const stageData = {
      sourced: candidates.filter((c) => c.stage === 'sourced').length,
      matched: candidates.filter((c) => c.stage === 'matched').length,
      screening: candidates.filter((c) => c.stage === 'screening').length,
      interviewScheduled: candidates.filter((c) => c.stage === 'interviewScheduled').length,
      interviewComplete: candidates.filter((c) => c.stage === 'interviewComplete').length,
      offer: candidates.filter((c) => c.stage === 'offer').length,
      hired: candidates.filter((c) => c.stage === 'hired').length,
    }

    const message = `Generate a pipeline summary for our current hiring status.\n\nOpen Roles: ${requisitions.length}\nTotal Active Candidates: ${candidates.length}\n\nRequisitions:\n${requisitions.map((r) => `- ${r.title} (${r.department}, ${r.location}) - ${r.daysOpen} days open`).join('\n')}\n\nPipeline Stage Counts:\n${Object.entries(stageData).map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n\nPlease provide an executive summary, identify bottlenecks, urgent items, and recommendations.`

    const result = await callAIAgent(message, AGENT_IDS.pipeline)

    if (result.success) {
      const data = result?.response?.result
      setPipelineSummary({
        executive_summary: data?.executive_summary ?? '',
        total_open_roles: data?.total_open_roles ?? requisitions.length,
        total_active_candidates: data?.total_active_candidates ?? candidates.length,
        avg_time_to_hire_days: data?.avg_time_to_hire_days ?? 0,
        stage_metrics: Array.isArray(data?.stage_metrics) ? data.stage_metrics : [],
        bottlenecks: Array.isArray(data?.bottlenecks) ? data.bottlenecks : [],
        urgent_items: Array.isArray(data?.urgent_items) ? data.urgent_items : [],
        recommendations: Array.isArray(data?.recommendations) ? data.recommendations : [],
      })
    } else {
      setErrorStates((prev) => ({ ...prev, pipeline: result?.error ?? 'Summary generation failed' }))
    }

    setLoadingStates((prev) => ({ ...prev, pipeline: false }))
    setActiveAgentId(null)
  }, [candidates, requisitions])

  // Pipeline stage action router
  const handlePipelineStageAction = useCallback((candidateId: string, action: string) => {
    switch (action) {
      case 'match': handleMatchCandidates(candidateId); break
      case 'screen': handleScreenCandidate(candidateId); break
      case 'schedule': handleScheduleFromPipeline(candidateId); break
      case 'analyze': handleAnalyzeFromPipeline(candidateId); break
      case 'offer': handleOfferFromPipeline(candidateId); break
    }
  }, [handleMatchCandidates, handleScreenCandidate, handleScheduleFromPipeline, handleAnalyzeFromPipeline, handleOfferFromPipeline])

  // Requisition save
  const handleSaveRequisition = useCallback((req: Requisition) => {
    setRequisitions((prev) => {
      const existing = prev.find((r) => r.id === req.id)
      if (existing) return prev.map((r) => r.id === req.id ? req : r)
      return [...prev, req]
    })
  }, [])

  // Navigation items
  const navItems = [
    { key: 'dashboard' as ViewType, label: 'Dashboard', icon: FiHome },
    { key: 'requisition' as ViewType, label: 'Requisitions', icon: FiBriefcase },
    { key: 'pipeline' as ViewType, label: 'Pipeline', icon: FiLayers },
    { key: 'candidates' as ViewType, label: 'Candidates', icon: FiUsers },
    { key: 'interviews' as ViewType, label: 'Interviews', icon: FiCalendar },
    { key: 'offers' as ViewType, label: 'Offers', icon: FiDollarSign },
    { key: 'settings' as ViewType, label: 'Settings', icon: FiSettings },
  ]

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-50 text-slate-900 font-sans">
        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <aside className={cn("bg-slate-100 border-r border-slate-200 flex flex-col transition-all duration-300 shrink-0", sidebarOpen ? "w-56" : "w-16")}>
            <div className="flex items-center gap-2 p-4 border-b border-slate-200">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 rounded-lg hover:bg-slate-200 transition-colors">
                <FiMenu className="h-5 w-5 text-slate-600" />
              </button>
              {sidebarOpen && <span className="font-semibold text-sm text-slate-900 tracking-tight">Talent AQ</span>}
            </div>

            <nav className="flex-1 p-2 space-y-1">
              {navItems.map((item) => (
                <button key={item.key} onClick={() => { setActiveView(item.key); setSelectedCandidate(null); setSelectedRequisition(null) }} className={cn("w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200", activeView === item.key ? "bg-slate-900 text-white shadow-md" : "text-slate-600 hover:bg-slate-200 hover:text-slate-900")}>
                  <item.icon className="h-4 w-4 shrink-0" />
                  {sidebarOpen && <span>{item.label}</span>}
                </button>
              ))}
            </nav>

            {/* Agent Status */}
            {sidebarOpen && (
              <div className="p-3 border-t border-slate-200">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">AI Agents</p>
                <div className="space-y-1">
                  {AGENTS_INFO.map((agent) => (
                    <div key={agent.id} className="flex items-center gap-2 text-xs">
                      <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", activeAgentId === agent.id ? "bg-green-500 animate-pulse" : "bg-slate-300")} />
                      <span className={cn("truncate", activeAgentId === agent.id ? "text-slate-900 font-medium" : "text-slate-500")}>{agent.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Main Content */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-3 flex items-center justify-between shrink-0">
              <div>
                <h1 className="text-lg font-semibold text-slate-900 tracking-tight">Talent Acquisition Command Center</h1>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Label htmlFor="sample-toggle" className="text-xs text-slate-500">Sample Data</Label>
                  <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={handleSampleToggle} />
                </div>
              </div>
            </header>

            {/* Content */}
            <main className="flex-1 overflow-y-auto p-6">
              {/* Dashboard */}
              {activeView === 'dashboard' && !selectedCandidate && (
                <DashboardView
                  requisitions={requisitions}
                  pipelineSummary={pipelineSummary}
                  onGenerateSummary={handleGenerateSummary}
                  onSelectRequisition={(req) => { setSelectedRequisition(req); setActiveView('requisition') }}
                  onAddRequisition={() => { setSelectedRequisition(null); setActiveView('requisition') }}
                  summaryLoading={loadingStates.pipeline ?? false}
                  summaryError={errorStates.pipeline ?? null}
                  sampleMode={sampleMode}
                />
              )}

              {/* Requisition Form */}
              {activeView === 'requisition' && !selectedCandidate && (
                <RequisitionForm
                  requisition={selectedRequisition}
                  onSave={handleSaveRequisition}
                  onCancel={() => { setSelectedRequisition(null); setActiveView('dashboard') }}
                  candidates={candidates}
                  onSourceCandidates={handleSourceCandidates}
                  sourcingLoading={loadingStates.sourcing ?? false}
                  sourcingError={errorStates.sourcing || null}
                />
              )}

              {/* Pipeline */}
              {activeView === 'pipeline' && !selectedCandidate && (
                <PipelineView
                  candidates={candidates}
                  onSelectCandidate={(c) => setSelectedCandidate(c)}
                  onStageAction={handlePipelineStageAction}
                  loadingActions={pipelineLoadingActions}
                  actionErrors={pipelineActionErrors}
                />
              )}

              {/* Candidates View */}
              {activeView === 'candidates' && !selectedCandidate && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Candidates</h2>
                    <p className="text-sm text-slate-500 mt-1">Manage all candidates and run interview analysis</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="rounded-xl border-slate-200">
                      <CardHeader className="pb-3"><CardTitle className="text-base">All Candidates</CardTitle></CardHeader>
                      <CardContent>
                        {candidates.length === 0 ? (
                          <div className="text-center py-6">
                            <FiUsers className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                            <p className="text-sm text-slate-500">No candidates yet. Source candidates from a job requisition.</p>
                          </div>
                        ) : (
                          <ScrollArea className="max-h-[500px]">
                            <div className="space-y-2">
                              {candidates.map((cand) => (
                                <div key={cand.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => setSelectedCandidate(cand)}>
                                  <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-slate-200 flex items-center justify-center text-sm font-semibold text-slate-600">{cand.name?.charAt(0) ?? 'C'}</div>
                                    <div>
                                      <p className="text-sm font-medium text-slate-900">{cand.name}</p>
                                      <p className="text-xs text-slate-500">{cand.currentTitle ?? ''} {cand.currentCompany ? `at ${cand.currentCompany}` : ''}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="rounded-lg text-xs capitalize">{cand.stage === 'interviewScheduled' ? 'Interview' : cand.stage === 'interviewComplete' ? 'Evaluated' : cand.stage}</Badge>
                                    <FiChevronRight className="h-4 w-4 text-slate-400" />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        )}
                      </CardContent>
                    </Card>

                    <InterviewAnalysisForm
                      candidates={candidates}
                      onAnalyze={handleAnalyzeInterview}
                      loading={loadingStates.analysis ?? false}
                      error={errorStates.analysis || null}
                    />
                  </div>
                </div>
              )}

              {/* Candidate Detail */}
              {selectedCandidate && (
                <CandidateDetail candidate={selectedCandidate} onBack={() => setSelectedCandidate(null)} />
              )}

              {/* Interviews */}
              {activeView === 'interviews' && !selectedCandidate && (
                <InterviewSchedulerForm
                  candidates={candidates}
                  onSchedule={handleScheduleInterview}
                  loading={loadingStates.scheduler ?? false}
                  error={errorStates.scheduler || null}
                  result={schedulerResult}
                />
              )}

              {/* Offers */}
              {activeView === 'offers' && !selectedCandidate && (
                <OffersView
                  onGenerateOffer={handleGenerateOffer}
                  loading={loadingStates.compensation ?? false}
                  error={errorStates.compensation || null}
                  result={compResult}
                />
              )}

              {/* Settings */}
              {activeView === 'settings' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Settings</h2>
                    <p className="text-sm text-slate-500 mt-1">Configure your recruitment pipeline settings</p>
                  </div>

                  <Card className="rounded-xl border-slate-200">
                    <CardHeader className="pb-3"><CardTitle className="text-base">Agent Configuration</CardTitle></CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {AGENTS_INFO.map((agent) => (
                          <div key={agent.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                            <div>
                              <p className="text-sm font-medium text-slate-900">{agent.name}</p>
                              <p className="text-xs text-slate-500">{agent.purpose}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="rounded-lg text-xs font-mono">{agent.id.slice(0, 8)}...</Badge>
                              <div className={cn("w-2 h-2 rounded-full", activeAgentId === agent.id ? "bg-green-500 animate-pulse" : "bg-slate-300")} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="rounded-xl border-slate-200">
                    <CardHeader className="pb-3"><CardTitle className="text-base">Pipeline Stages</CardTitle></CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { name: 'Sourced', color: 'bg-blue-500' },
                          { name: 'Matched', color: 'bg-purple-500' },
                          { name: 'Screening', color: 'bg-yellow-500' },
                          { name: 'Interview Scheduled', color: 'bg-orange-500' },
                          { name: 'Interview Complete', color: 'bg-teal-500' },
                          { name: 'Offer', color: 'bg-green-500' },
                          { name: 'Hired', color: 'bg-emerald-600' },
                        ].map((stage) => (
                          <div key={stage.name} className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg">
                            <div className={`w-3 h-3 rounded-full ${stage.color}`} />
                            <span className="text-sm text-slate-700">{stage.name}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </main>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
