import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiGet, apiPost } from '../lib/api';
import { Card, Button, Input, PageHeader, Loading } from '../components/ui';

export default function AiPage() {
  const [question, setQuestion] = useState('');
  const [desc, setDesc] = useState('');
  const { data: insights, isLoading } = useQuery({ queryKey: ['ai-insights'], queryFn: () => apiGet('/ai/insights') });
  const { data: budgetSuggestions } = useQuery({ queryKey: ['ai-budget'], queryFn: () => apiGet('/ai/budget-suggestions') });
  const suggest = useMutation({ mutationFn: () => apiPost('/ai/suggest-category', { description: desc }) });
  const query = useMutation({ mutationFn: () => apiPost('/ai/query', { question }) });

  if (isLoading) return <Loading />;
  return (
    <div>
      <PageHeader title="AI Assistant" />
      <p className="mb-4 text-sm text-slate-400">Informational insights only — not financial advice.</p>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Insights"><ul className="space-y-2">{(insights?.insights||[]).map((i,idx)=><li key={idx} className="text-sm">{i.message}</li>)}</ul></Card>
        <Card title="Budget Suggestions"><pre className="text-xs">{JSON.stringify(budgetSuggestions?.suggestions, null, 2)}</pre></Card>
        <Card title="Category Suggestion"><div className="flex gap-2"><Input value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Transaction description" /><Button onClick={()=>suggest.mutate()}>Suggest</Button></div>{suggest.data && <p className="mt-2 text-sm">{suggest.data.name} ({Math.round(suggest.data.confidence*100)}%)</p>}</Card>
        <Card title="Ask a question"><div className="flex gap-2"><Input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="How much did I spend?" /><Button onClick={()=>query.mutate()}>Ask</Button></div>{query.data && <p className="mt-2 text-sm">{query.data.answer}</p>}</Card>
      </div>
    </div>
  );
}
