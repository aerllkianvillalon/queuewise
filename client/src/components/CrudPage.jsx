import { useRef, useState } from 'react';
import { api } from '../api/api.js';
import useLoad from '../api/useLoad.js';
import ConfirmDialog from './ConfirmDialog.jsx';
import DataTable from './DataTable.jsx';
import FormField from './FormField.jsx';
import Icon from './Icon.jsx';
import Loading from './Loading.jsx';
import Message from './Message.jsx';
import PageHeader from './PageHeader.jsx';
import Stat from './Stat.jsx';

// One reusable list + add/edit/delete screen. Each admin page passes its own props.
//   nameKey:  the field that names a record (used in messages)
//   summary:  function(rows) that returns the summary tiles
//   searchText: function(row) that returns the text the search box looks in
export default function CrudPage({
  title, description, noun, path, fields, columns, emptyForm, nameKey, summary, searchText,
}) {
  const { data, error, reload } = useLoad(path);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [busy, setBusy] = useState(false);
  const formRef = useRef(null);

  function reset() {
    setForm(emptyForm);
    setEditingId(null);
    setFormError('');
  }

  function startEdit(row) {
    const values = {};
    for (const key of Object.keys(emptyForm)) values[key] = String(row[key] ?? '');
    setForm(values);
    setEditingId(row.id);
    setFormError('');
    setNotice('');
    setDeleteError('');
    // On phones the form is above the list, so bring it into view.
    formRef.current.scrollIntoView({ block: 'nearest' });
    formRef.current.querySelector('input, select').focus({ preventScroll: true });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setNotice('');
    setFormError('');
    setDeleteError('');
    try {
      await api(editingId ? `${path}/${editingId}` : path, {
        method: editingId ? 'PUT' : 'POST',
        body: form,
      });
      setNotice(`${form[nameKey]} ${editingId ? 'saved' : 'added'}.`);
      reset();
      await reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    const row = deleting;
    setDeleting(null);
    setNotice('');
    setDeleteError('');
    try {
      await api(`${path}/${row.id}`, { method: 'DELETE' });
      setNotice(`${row[nameKey]} deleted.`);
      if (editingId === row.id) reset();
      await reload();
    } catch (err) {
      setDeleteError(err.message); // shown beside the list, where the user clicked
    }
  }

  const actions = {
    key: 'actions',
    label: 'Actions',
    render: (row) => (
      <div className="actions">
        <button className="secondary small" onClick={() => startEdit(row)}>Edit</button>
        <button className="danger-text small" onClick={() => setDeleting(row)}>Delete</button>
      </div>
    ),
  };

  const shown = (data || []).filter((row) =>
    searchText(row).toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <>
      <PageHeader title={title}>{description}</PageHeader>
      {data && (
        <div className="tiles admin-tiles">
          {summary(data).map((tile) => <Stat key={tile.label} {...tile} />)}
        </div>
      )}
      <div className="split form-first admin-split">
        <form ref={formRef} className={editingId ? 'panel editing admin-form' : 'panel admin-form'} onSubmit={handleSubmit}>
          <h2 className="card-title">
            <span className="card-icon"><Icon name={editingId ? 'edit' : 'plus'} /></span>
            {editingId ? `Edit ${noun}` : `Add ${noun}`}
          </h2>
          {fields.map((field) => (
            <FormField
              key={field.name}
              {...field}
              required={field.name === 'password' ? !editingId : true}
              value={form[field.name]}
              onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
            />
          ))}
          <div className="actions">
            <button disabled={busy}>{editingId ? 'Save changes' : `Add ${noun}`}</button>
            {editingId && <button type="button" className="secondary" onClick={reset}>Cancel</button>}
          </div>
          <Message text={formError} />
        </form>
        <section className="card-table">
          <div className="toolbar">
            <h2>All {title.toLowerCase()}</h2>
            <label className="search">
              <Icon name="search" />
              <input type="search" placeholder={`Search ${title.toLowerCase()}`}
                aria-label={`Search ${title.toLowerCase()}`}
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </label>
            {data && <span className="muted">{shown.length} of {data.length}</span>}
          </div>
          <Message text={error || deleteError} />
          <Message text={notice} type="success" />
          {data
            ? <DataTable columns={[...columns, actions]} rows={shown}
                emptyText={search ? 'Nothing matches your search.' : 'Nothing here yet. Add one using the form.'} />
            : !error && <Loading />}
        </section>
      </div>
      <ConfirmDialog open={Boolean(deleting)} title={`Delete ${noun}?`}
        message={deleting ? `${deleting[nameKey]} will be permanently deleted.` : ''}
        onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
    </>
  );
}
