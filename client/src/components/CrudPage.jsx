import { useEffect, useRef, useState } from 'react';
import { api } from '../api/api.js';
import useLoad from '../api/useLoad.js';
import ConfirmDialog from './ConfirmDialog.jsx';
import DataTable from './DataTable.jsx';
import FormField from './FormField.jsx';
import AdminWelcome from './AdminWelcome.jsx';
import Icon from './Icon.jsx';
import Loading from './Loading.jsx';
import Message from './Message.jsx';
import PageHeader from './PageHeader.jsx';
import Stat from './Stat.jsx';

// One reusable list + add/edit/delete screen. Each admin page passes its own props.
//   nameKey:  the field that names a record (used in messages)
//   welcome:  true shows the "Hi" strip for the admin (used on the first admin page)
//   summary:  function(rows) that returns the summary tiles
//   searchText: function(row) that returns the text the search box looks in
//   fields:   a list, or a function(form, editingId) that returns the list (for forms that change)
//   deleteInfo: optional { usagePath(row), describe(row, count) -> {title, message, confirmLabel} }.
//             Asks the server how many queue records an account has before it is deleted.
//   tabs:     optional { key, options: [[value, label], ...] } for filter buttons above the list
export default function CrudPage({
  title, description, noun, path, fields, columns, emptyForm, nameKey, summary, searchText, tabs, deleteInfo, welcome,
}) {
  const { data, error, reload } = useLoad(path);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [busy, setBusy] = useState(false);
  const noticeBox = useRef(null);

  // The message sits under the summary tiles, so bring it into view when it changes.
  useEffect(() => {
    if (notice || deleteError) noticeBox.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [notice, deleteError]);
  const formRef = useRef(null);

  function reset() {
    setForm(emptyForm);
    setEditingId(null);
    setFormError('');
  }

  function startEdit(row) {
    const values = {};
    for (const key of Object.keys(emptyForm)) {
      values[key] = Array.isArray(row[key]) ? row[key].map(String) : String(row[key] ?? '');
    }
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

  // Asks the server first when the page needs to warn about queue history.
  async function askDelete(row) {
    setDeleteError('');
    setNotice('');
    if (!deleteInfo) return setDeleting({ row, count: 0 });
    try {
      const { entries } = await api(deleteInfo.usagePath(row));
      setDeleting({ row, count: entries });
    } catch (err) {
      setDeleteError(err.message);
    }
  }

  async function confirmDelete() {
    const { row, count } = deleting;
    setDeleting(null);
    setNotice('');
    setDeleteError('');
    try {
      await api(`${path}/${row.id}${count ? '?withHistory=1' : ''}`, { method: 'DELETE' });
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
        <button className="danger-text small" onClick={() => askDelete(row)}>Delete</button>
      </div>
    ),
  };

  const shown = (data || []).filter((row) =>
    (!tabs || !tab || row[tabs.key] === tab)
    && searchText(row).toLowerCase().includes(search.trim().toLowerCase()));
  const searchBox = (
    <label className="search">
      <Icon name="search" />
      <input type="search" placeholder={`Search ${title.toLowerCase()}`}
        aria-label={`Search ${title.toLowerCase()}`}
        value={search} onChange={(e) => setSearch(e.target.value)} />
    </label>
  );
  const dialogText = !deleting ? {}
    : deleting.count && deleteInfo ? deleteInfo.describe(deleting.row, deleting.count)
      : { title: `Delete ${noun}?`, message: `${deleting.row[nameKey]} will be permanently deleted.` };
  const fieldList = typeof fields === 'function' ? fields(form, editingId) : fields;

  return (
    <>
      <PageHeader title={title}>{description}</PageHeader>
      {welcome && <AdminWelcome />}
      {data && (
        <div className="tiles admin-tiles">
          {summary(data).map((tile) => <Stat key={tile.label} {...tile} />)}
        </div>
      )}
      <div ref={noticeBox} className="notice-slot">
        <Message text={error || deleteError} />
        <Message text={notice} type="success" />
      </div>
      <div className="split form-first admin-split">
        <form ref={formRef} className={editingId ? 'panel editing admin-form' : 'panel admin-form'} onSubmit={handleSubmit}>
          <h2 className="card-title">
            <span className="card-icon"><Icon name={editingId ? 'edit' : 'plus'} /></span>
            {editingId ? `Edit ${noun}` : `Add ${noun}`}
          </h2>
          {fieldList.map((field) => (field.custom ? (
            <div key={field.name}>{field.custom(form[field.name], (next) => setForm({ ...form, [field.name]: next }))}</div>
          ) : (
            <FormField
              key={field.name}
              {...field}
              required={field.name === 'password' ? !editingId : true}
              value={form[field.name]}
              onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
            />
          )))}
          <div className="actions">
            <button disabled={busy}>{editingId ? 'Save changes' : `Add ${noun}`}</button>
            {editingId && <button type="button" className="secondary" onClick={reset}>Cancel</button>}
          </div>
          <Message text={formError} />
        </form>
        <section className="card-table">
          <div className="toolbar">
            <div className="toolbar-title">
              <h2>All {title.toLowerCase()}</h2>
              {data && <span className="count-pill">{shown.length} of {data.length}</span>}
            </div>
            {!tabs && searchBox}
          </div>
          {tabs && data && (
            <div className="tab-row" role="group" aria-label={`Show ${title.toLowerCase()}`}>
              {tabs.options.map(([value, label]) => (
                <button key={value} type="button" className="seg" aria-pressed={tab === value}
                  onClick={() => setTab(value)}>
                  {label}
                  <span className="seg-count">
                    {value ? data.filter((r) => r[tabs.key] === value).length : data.length}
                  </span>
                </button>
              ))}
              {searchBox}
            </div>
          )}
          {data
            ? <DataTable columns={[...columns, actions]} rows={shown} pageSize={10}
                emptyText={search ? 'Nothing matches your search.' : 'Nothing here yet. Add one using the form.'} />
            : !error && <Loading />}
        </section>
      </div>
      <ConfirmDialog open={Boolean(deleting)} icon="trash" tone="danger" {...dialogText}
        onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
    </>
  );
}
