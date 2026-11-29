import { useEffect, useState } from 'react';
import Drawer from '../components/Drawer';
import { Link, useNavigate } from 'react-router-dom';
import {
  
  PlusCircle,
  Search,
  
  ArrowRight,
  
  
  Wrench } from 'lucide-react';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import {
  STATUT_LABELS,
  PRIORITE_LABELS,
  PRIORITES,
  type Reclamation,
  type StatutReclamation } from '../api/types';
import { formatDateTime } from '../utils/format';

export default function ReclamationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [reclamations, setReclamations] = useState<Reclamation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filtres de recherche
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatut] = useState<string>('');
  const [selectedPriorite, setSelectedPriorite] = useState<string>('');
  const [view, setView] = useState<'kanban' | 'liste'>('kanban');
  const [open, setOpen] = useState<Reclamation | null>(null);

  const fetchReclamations = () => {
    setLoading(true);
    api
      .get<Reclamation[]>('/reclamations')
      .then((res) => setReclamations(res.data))
      .catch((err) => setError(errorMessage(err, 'Impossible de charger les réclamations.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchReclamations();
  }, []);

  const getStatutBadgeClass = (statut: StatutReclamation) => {
    switch (statut) {
      case 'NOUVEAU':
        return 'badge badge-blue';
      case 'AFFECTEE':
      case 'EN_COURS':
        return 'badge badge-amber';
      case 'RESOLU':
      case 'CLOTURE':
        return 'badge badge-green';
      default:
        return 'badge';
    }
  };

  // Filtrage dynamique des réclamations
  const filteredReclamations = reclamations.filter((rec) => {
    const matchSearch =
      rec.equipementReference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (rec.salleNom && rec.salleNom.toLowerCase().includes(searchTerm.toLowerCase())) ||
      rec.declarantNom.toLowerCase().includes(searchTerm.toLowerCase());

    const matchStatut = selectedStatut ? rec.statut === selectedStatut : true;
    const matchPriorite = selectedPriorite ? rec.priorite === selectedPriorite : true;

    return matchSearch && matchStatut && matchPriorite;
  });

  const SLA: Record<string, number> = { URGENTE: 4, HAUTE: 24, MOYENNE: 72, BASSE: 168 };
  const COLS: StatutReclamation[] = ['NOUVEAU', 'AFFECTEE', 'EN_COURS', 'RESOLU', 'CLOTURE'];
  const sla = (r: Reclamation) => {
    if (['RESOLU', 'CLOTURE'].includes(r.statut)) return null;
    const left = new Date(r.dateCreation).getTime() + (SLA[r.priorite] ?? 72) * 3600_000 - Date.now();
    const m = Math.round(Math.abs(left) / 60000);
    const t = m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} j`;
    return { late: left < 0, soon: left >= 0 && left < 2 * 3600_000, text: left < 0 ? `En retard de ${t}` : `Reste ${t}` };
  };
  const Card = ({ r }: { r: Reclamation }) => {
    const d = sla(r);
    return (
      <button type="button" className="kb-card" onClick={() => setOpen(r)}>
        <div className="kb-top">
          <span className={`prio prio-${r.priorite}`}>{PRIORITE_LABELS[r.priorite]}</span>
          <span className="kb-id">#{r.id}</span>
        </div>
        <strong>{r.equipementReference}</strong>
        <p>{r.description}</p>
        <div className="kb-foot">
          {d ? <span className={`kb-sla ${d.late ? 'late' : d.soon ? 'soon' : ''}`}>{d.text}</span> : <span className="kb-sla">Terminée</span>}
        </div>
      </button>
    );
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">
            {user?.role === 'DECLARANT' ? 'Mes réclamations' : 'Gestion des réclamations'}
          </h1>
          <p className="dashboard-subtitle">Suivez l'état des pannes signalées et leur prise en charge technique.</p>
        </div>
        {user?.role === 'DECLARANT' && (
          <Link to="/reclamations/nouvelle" className="btn-primary-pro">
            <PlusCircle size={18} /><span>Signaler une panne</span>
          </Link>
        )}
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="cmdbar">
        <div className="search-box cmd-search">
          <Search size={16} className="search-icon" />
          <input type="text" placeholder="Rechercher : équipement, salle, déclarant…" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} aria-label="Rechercher" />
        </div>
        <div className="seg" role="group" aria-label="Priorité">
          <button className={selectedPriorite === '' ? 'on' : ''} onClick={() => setSelectedPriorite('')}>Toutes</button>
          {PRIORITES.map((p) => (
            <button key={p} className={selectedPriorite === p ? 'on' : ''} onClick={() => setSelectedPriorite(selectedPriorite === p ? '' : p)}>{PRIORITE_LABELS[p]}</button>
          ))}
        </div>
        <div className="seg" role="group" aria-label="Vue">
          <button className={view === 'kanban' ? 'on' : ''} onClick={() => setView('kanban')}>Kanban</button>
          <button className={view === 'liste' ? 'on' : ''} onClick={() => setView('liste')}>Liste</button>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Chargement…</div>
      ) : filteredReclamations.length === 0 ? (
        <div className="empty-state"><Wrench size={36} className="empty-icon" /><h3>Aucune réclamation</h3><p>Modifiez la recherche ou la priorité.</p></div>
      ) : view === 'kanban' ? (
        <div className="kb-board">
          {COLS.map((c) => {
            const items = filteredReclamations.filter((r) => r.statut === c);
            return (
              <section key={c} className="kb-col" aria-label={STATUT_LABELS[c]}>
                <h3><span>{STATUT_LABELS[c]}</span><em>{items.length}</em></h3>
                <div className="kb-list">
                  {items.map((r) => <Card key={r.id} r={r} />)}
                  {items.length === 0 && <p className="kb-empty">Vide</p>}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="kb-rows">
          {filteredReclamations.map((r) => (
            <button key={r.id} className="kb-row" onClick={() => setOpen(r)}>
              <span className={`prio prio-${r.priorite}`}>{PRIORITE_LABELS[r.priorite]}</span>
              <strong>{r.equipementReference}</strong>
              <span className="kb-row-desc">{r.description}</span>
              <span className={getStatutBadgeClass(r.statut)}>{STATUT_LABELS[r.statut]}</span>
              <span className="kb-row-date">{formatDateTime(r.dateCreation)}</span>
            </button>
          ))}
        </div>
      )}

      <Drawer
        open={open !== null}
        onClose={() => setOpen(null)}
        title={open ? `Réclamation #${open.id}` : ''}
        subtitle={open ? `${open.equipementReference} · ${open.equipementLibelle}` : ''}
        footer={open && (
          <button className="btn-primary-pro" onClick={() => navigate(`/reclamations/${open.id}`)}>
            Ouvrir la fiche complète <ArrowRight size={16} />
          </button>
        )}
      >
        {open && (
          <dl className="drawer-dl">
            <dt>Statut</dt><dd><span className={getStatutBadgeClass(open.statut)}>{STATUT_LABELS[open.statut]}</span></dd>
            <dt>Priorité</dt><dd><span className={`prio prio-${open.priorite}`}>{PRIORITE_LABELS[open.priorite]}</span></dd>
            <dt>Catégorie</dt><dd>{open.categorie ?? '—'}</dd>
            <dt>Salle</dt><dd>{open.salleNom ?? '—'}</dd>
            <dt>Déclarant</dt><dd>{open.declarantNom}</dd>
            <dt>Technicien</dt><dd>{open.technicienNom ?? 'Non affectée'}</dd>
            <dt>Créée le</dt><dd>{formatDateTime(open.dateCreation)}</dd>
            <dt>Description</dt><dd className="drawer-desc">{open.description}</dd>
          </dl>
        )}
      </Drawer>
    </div>
  );
}
