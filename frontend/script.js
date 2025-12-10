// minimal frontend JS
const uploadForm = document.getElementById('uploadForm');
const fileInput = document.getElementById('fileInput');
const messageDiv = document.getElementById('message');
const tableBody = document.querySelector('#documentsTable tbody');
const API_BASE = '/';

function showMessage(text, isError=false){
  messageDiv.textContent = text;
  messageDiv.style.color = isError ? '#b91c1c' : '#15803d';
  clearTimeout(showMessage._t);
  showMessage._t = setTimeout(()=> messageDiv.textContent = '', 4000);
}

async function fetchDocuments(){
  try{
    const res = await fetch(API_BASE + 'documents');
    if(!res.ok) throw new Error('fetch failed');
    const docs = await res.json();
    renderTable(docs);
  }catch(e){ console.error(e); showMessage('Failed to load documents', true); }
}

function renderTable(docs){
  tableBody.innerHTML = '';
  if(!docs || docs.length === 0){
    tableBody.innerHTML = '<tr><td colspan="4" style="padding:12px">No documents uploaded yet.</td></tr>';
    return;
  }
  docs.forEach(doc=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(doc.filename)}</td>
      <td>${Math.round((doc.filesize||0)/1024)}</td>
      <td>${new Date(doc.created_at).toLocaleString()}</td>
      <td class="actions">
        <button class="download" data-id="${doc.id}">Download</button>
        <button class="delete danger" data-id="${doc.id}">Delete</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
  document.querySelectorAll('button.download').forEach(b=>b.onclick=()=> window.location = API_BASE + 'documents/' + b.dataset.id);
  document.querySelectorAll('button.delete').forEach(b=> b.onclick = async ()=>{
    if(!confirm('Delete this document?')) return;
    try{
      const res = await fetch(API_BASE + 'documents/' + b.dataset.id, { method: 'DELETE' });
      const j = await res.json();
      if(!res.ok) throw new Error(j.error||'Delete failed');
      showMessage(j.message || 'Deleted');
      fetchDocuments();
    }catch(e){ console.error(e); showMessage('Delete failed', true); }
  });
}

function escapeHtml(s){ 
  if(!s) return ''; 
  return s.replace(/[&<"']/g, m=>({'&':'&amp;','<':'&lt;','"':'&quot;',"'":'&#039;'}[m]));
}

uploadForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const file = fileInput.files[0];
  if(!file) return showMessage('Choose a PDF', true);
  if(file.type !== 'application/pdf') return showMessage('Only PDFs allowed', true);
  if(file.size > 5*1024*1024) return showMessage('File too large (max 5MB)', true);

  const fd = new FormData();
  fd.append('file', file);
  try{
    const res = await fetch(API_BASE + 'documents/upload', { method: 'POST', body: fd });
    const j = await res.json();
    if(!res.ok) throw new Error(j.error || 'Upload failed');
    showMessage(j.message || 'Uploaded');
    fileInput.value = '';
    fetchDocuments();
  }catch(e){ console.error(e); showMessage('Upload failed', true); }
});

fetchDocuments();
