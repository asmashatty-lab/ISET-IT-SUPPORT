import { useEffect, useRef, useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Laptop, PlusCircle, Search, Pencil, Trash2 } from 'lucide-react';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import {
  ETAT_LABELS,
  ETATS,
  type Equipement,
  type EtatEquipement,
  type Salle,
  type TypeEquipement } from '../api/types';
import { formatPrix } from '../utils/format';
import { deleteEquipement } from '../api/materiel';
import EquipementForm from '../components/EquipementForm';
import Drawer from '../components/Drawer';
import QrCodeView from '../components/QrCodeView';

export default function EquipementsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [equipements, setEquipements] = useState<Equipement[]>([]);
  const [salles, setSalles] = useState<Salle[]>([]);
  const [types, setTypes] = useState<TypeEquipement[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filtres interactifs
  const [searchTerm, setSearchTerm] = useState(params.get('q') ?? '');
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedSalle, setSelectedSalle] = useState<string>('');
  const [selectedEtat, setSelectedEtat] = useState<string>('');

  const isAdmin = user?.role === 'ADMINISTRATEUR';
  // Formulaire : undefined = fermé, null = création, sinon = modification
  const [enEdition, setEnEdition] = useState<Equipement | null | undefined>(undefined);
  const [ok, setOk] = useState('');
  const [sel, setSel] = useState<Equipement | null>(null);
  const [showQr, setShowQr] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Raccourci « / » ou Ctrl+K : focus sur la recherche
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = ['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName);
      if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const charger = () => {
    setLoading(true);
    Promise.all([
      api.get<Equipement[]>('/equipements'),
      api.get<Salle[]>('/salles').catch(() => ({ data: [] })),
      api.get<TypeEquipement[]>('/types').catch(() => ({ data: [] })),
    ])
      .then(([eqRes, salleRes, typeRes]) => {
        setEquipements(eqRes.data);
        setSalles(salleRes.data);
        setTypes(typeRes.data);
      })
      .catch((err) => setError(errorMessage(err, 'Impossible de charger le parc matériel.')))
      .finally(() => setLoading(false));
  };

  useEffect(charger, []);

  const supprimer = async (eq: Equipement) => {
    if (!window.confirm(`Supprimer l'équipement ${eq.reference} ? Cette action est définitive.`)) return;
    setError(null); setOk('');
    try {
      await deleteEquipement(eq.id);
      setOk(`Équipement ${eq.reference} supprimé.`);
      charger();
    } catch (err) {
      setError(errorMessage(err, 'Suppression impossible : cet équipement a peut-être un historique de pannes.'));
    }
  };

  const getEtatBadgeClass = (etat: EtatEquipement) => {
    switch (etat) {
      case 'EN_SERVICE':
        return 'badge badge-green';
      case 'EN_PANNE':
        return 'badge badge-red';
      case 'EN_MAINTENANCE':
        return 'badge badge-amber';
      case 'HORS_SERVICE':
        return 'badge';
      default:
        return 'badge';
    }
  };

  // Filtrage local de la liste
  const filteredEquipements = useMemo(() => {
    return equipements.filter((eq) => {
      const matchSearch =
        eq.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (eq.marque && eq.marque.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (eq.modele && eq.modele.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (eq.numeroSerie && eq.numeroSerie.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchType = selectedType ? eq.typeId?.toString() === selectedType : true;
      const matchSalle = selectedSalle ? eq.salleId?.toString() === selectedSalle : true;
      const matchEtat = selectedEtat ? eq.etat === selectedEtat : true;

      return matchSearch && matchType && matchSalle && matchEtat;
    });
  }, [equipements, searchTerm, selectedType, selectedSalle, selectedEtat]);

  return (
    <div className="dashboard-container">
      {/* En-tête de la page */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Parc Matériel</h1>
          <p className="dashboard-subtitle">
            Équipements, salles et étiquettes QR.
          </p>
        </div>

        {isAdmin && (
          <button type="button" className="btn-primary-pro" onClick={() => setEnEdition(null)}>
            <PlusCircle size={18} />
            <span>Ajouter un équipement</span>
          </button>
        )}
      </div>

      {error && <div className="alert-error">{error}</div>}
      {ok && <div className="alert-success">{ok}</div>}

      {enEdition !== undefined && (
        <EquipementForm
          equipement={enEdition}
          salles={salles}
          types={types}
          onClose={() => setEnEdition(undefined)}
          onSaved={(saved) => {
            setEnEdition(undefined);
            setOk(`Équipement ${saved.reference} enregistré.`);
            charger();
          }}
        />
      )}

      {/* Barre de commande */}
      <div className="cmdbar">
        <div className="search-box cmd-search">
          <Search size={16} className="search-icon" />
          <input
            ref={searchRef}
            type="text"
            placeholder="Rechercher…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Rechercher un équipement"
          />
        </div>
        <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)} aria-label="Type">
          <option value="">Tous les types</option>
          {types.map((t) => <option key={t.id} value={t.id.toString()}>{t.libelle}</option>)}
        </select>
        <select value={selectedSalle} onChange={(e) => setSelectedSalle(e.target.value)} aria-label="Salle">
          <option value="">Toutes les salles</option>
          {salles.map((sa) => <option key={sa.id} value={sa.id.toString()}>{sa.nom}</option>)}
        </select>
        <div className="etat-chips" role="group" aria-label="État">
          <button className={`etat-chip ${selectedEtat === '' ? 'on' : ''}`} onClick={() => setSelectedEtat('')}>
            Tous <em>{equipements.length}</em>
          </button>
          {ETATS.map((et) => (
            <button key={et} className={`etat-chip etat-${et} ${selectedEtat === et ? 'on' : ''}`} onClick={() => setSelectedEtat(selectedEtat === et ? '' : et)}>
              {ETAT_LABELS[et]} <em>{equipements.filter((e) => e.etat === et).length}</em>
            </button>
          ))}
        </div>
      </div>

      {/* Tableau interactif des équipements */}
      <div className="panel-card">
        <div className="panel-header" style={{ marginBottom: '1rem' }}>
          <div>
            <h2>Équipements répertoriés</h2>
            <p className="panel-sub">
              Affichage de <strong style={{ color: 'var(--primary)' }}>{filteredEquipements.length}</strong> équipement(s) sur {equipements.length} au total
            </p>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Chargement du parc matériel...</div>
        ) : filteredEquipements.length === 0 ? (
          <div className="empty-state">
            <Laptop size={36} className="empty-icon" />
            <h3>Aucun équipement trouvé</h3>
            <p>Modifiez vos critères de recherche ou réinitialisez les filtres.</p>
          </div>
        ) : (
          <div className="eq-grid">
            {filteredEquipements.map((eq) => (
              <article
                key={eq.id}
                className="eq-card"
                tabIndex={0}
                onClick={() => setSel(eq)}
                onKeyDown={(e) => { if (e.key === 'Enter') setSel(eq); }}
              >
                <div className="eq-card-top">
                  <span className="eq-ref">{eq.reference}</span>
                  <span className={getEtatBadgeClass(eq.etat)}>{ETAT_LABELS[eq.etat]}</span>
                </div>
                <h3 className="eq-title">{eq.marque} {eq.modele}</h3>
                <p className="eq-type">{eq.typeLibelle ?? '—'} · {eq.salleNom ?? 'Non assignée'}</p>
                {isAdmin && (
                  <div className="eq-actions" onClick={(e) => e.stopPropagation()}>
                    <button type="button" className="btn btn-small" onClick={() => setEnEdition(eq)} aria-label={`Modifier ${eq.reference}`}>
                      <Pencil size={14} />
                    </button>
                    <button type="button" className="btn btn-small danger" onClick={() => supprimer(eq)} aria-label={`Supprimer ${eq.reference}`}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      <Drawer
        open={sel !== null}
        onClose={() => { setSel(null); setShowQr(false); }}
        title={sel ? `${sel.marque ?? ''} ${sel.modele ?? ''}`.trim() || sel.reference : ''}
        subtitle={sel?.reference}
        footer={sel && (
          <>
            <button className="btn-primary-pro" onClick={() => navigate(`/equipements/${sel.id}`)}>Fiche complète et historique</button>
            <button type="button" className="btn" onClick={() => setShowQr(true)}>QR code</button>
            {isAdmin && <button type="button" className="btn" onClick={() => { setEnEdition(sel); setSel(null); }}><Pencil size={14} /> Modifier</button>}
          </>
        )}
      >
        {sel && (
          <dl className="drawer-dl">
            <dt>État</dt><dd><span className={getEtatBadgeClass(sel.etat)}>{ETAT_LABELS[sel.etat]}</span></dd>
            <dt>Type</dt><dd>{sel.typeLibelle ?? '—'}</dd>
            <dt>Salle</dt><dd>{sel.salleNom ?? 'Non assignée'}</dd>
            <dt>N° de série</dt><dd>{sel.numeroSerie ?? '—'}</dd>
            <dt>Acquisition</dt><dd>{sel.dateAcquisition ?? '—'}</dd>
            <dt>Prix d'achat</dt><dd>{formatPrix(sel.prixAchat)}</dd>
          </dl>
        )}
      </Drawer>
      {showQr && sel && <QrCodeView equipement={sel} onClose={() => setShowQr(false)} />}
    </div>
  );
}