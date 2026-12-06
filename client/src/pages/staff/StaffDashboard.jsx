import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import useLoad from '../../api/useLoad.js';
import DataTable from '../../components/DataTable.jsx';
import ChoiceGroup from '../../components/ChoiceGroup.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Message from '../../components/Message.jsx';
import { formatClass, formatTime } from '../../format.js';
import StatusBadge from '../../components/StatusBadge.jsx';

const columns = [
  { key: 'code', label: 'Number', render: (row) => <b>{row.code}</b> },
  { key: 'student_name', label: 'Student' },
  // Lets staff compare with the school ID at the counter.
  { key: 'student_number', label: 'Student number', render: (row) => row.student_number || 'Not set' },
  { key: 'course', label: 'Course and section', render: formatClass },
  { key: 'service_name', label: 'Service' },
  { key: 'created_at', label: 'Taken at', render: (row) => formatTime(row.created_at) },
  { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
];

export default function StaffDashboard() {
  const options = useLoad('/options');
  const { user } = useAuth();
  const assigned = user.counter_id; // empty means this staff member can use any counter
  const [counterId, setCounterId] = useState(assigned ? String(assigned) : '');
  const queue = useLoad(counterId && `/staff/counters/${counterId}/queue`, 5000);
  const rows = queue.data || [];
  return (
    <>
      <PageHeader title="Staff dashboard">
        {assigned ? 'Call students at your counter in order.' : 'Choose your counter, then call students in order.'}
      </PageHeader>
      <ChoiceGroup legend="Counter" name="counter" value={counterId}
        options={(options.data?.counters || [])
          .filter((c) => !assigned || c.id === assigned).map((c) => ({ value: c.id, label: c.name, mark: c.prefix }))}
        onChange={setCounterId} />
      <Message text={options.error || queue.error} />

      {counterId && queue.data && (
        <>
          <section className="card-table">
            <div className="toolbar"><h2>Today's line</h2></div>
            <DataTable columns={columns} rows={rows} emptyText="No one is waiting." />
          </section>
        </>
      )}
    </>
  );
}
