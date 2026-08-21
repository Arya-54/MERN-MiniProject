import { useState } from 'react';
import { apiGet } from '../lib/api';
import { Card, Button, Select, PageHeader } from '../components/ui';
import toast from 'react-hot-toast';

export default function ReportsPage() {
  const [type, setType] = useState('monthly');
  const [report, setReport] = useState(null);

  const load = async () => {
    try { setReport(await apiGet(`/reports/${type}`)); toast.success('Report loaded'); }
    catch (e) { toast.error(e.message); }
  };

  const exportCsv = () => { window.open('/api/reports/export/csv', '_blank'); };
  const exportPdf = () => { window.open(`/api/reports/export/pdf?type=${type}`, '_blank'); };

  return (
    <div>
      <PageHeader title="Reports" />
      <Card className="mb-4">
        <div className="flex flex-wrap gap-3">
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            {['monthly','yearly','income','expense','budget','savings','category'].map(t=><option key={t} value={t}>{t}</option>)}
          </Select>
          <Button onClick={load}>Generate</Button>
          <Button variant="secondary" onClick={exportCsv}>Export CSV</Button>
          <Button variant="secondary" onClick={exportPdf}>Export PDF</Button>
        </div>
      </Card>
      {report && <Card title="Report Data"><pre className="overflow-auto text-xs text-slate-300">{JSON.stringify(report, null, 2)}</pre></Card>}
    </div>
  );
}
