import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Boxes,
  Gauge,
  AlertCircle,
  CalendarClock,
  Printer,
  Projector,
  Monitor,
  Wind,
  RefreshCw,
  Clock,
  Download,
  Lightbulb,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react';
import {
  attentionItems,
  monthlyIncidents,
  parcState,
  recentIncidents,
  summaryCards,
  type StatusKey,
} from '../design/dashboardData';

const SUMMARY_ICONS: Record<string, LucideIcon> = {
  boxes: Boxes,
  gauge: Gauge,
  alert: AlertCircle,
  calendar: CalendarClock,
};

const INCIDENT_ICONS: Record<string, LucideIcon> = {
  printer: Printer,
  projector: Projector,
  computer: Monitor,
  air: Wind,
};

const ATTENTION_ICONS: Record<string, LucideIcon> = {
  repeat: RefreshCw,
  clock: Clock,
  calendar: CalendarClock,
};

const STATUS_LABELS: Record<StatusKey, string> = {
  NOUVEAU: 'Nouveau',
  EN_COURS: 'En cours',
  RESOLU: 'Résolu',
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const [exported, setExported] = useState(false);

  const today = useMemo(
    () => new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    [],
  );

  const parts = useMemo(() => {
    const p = (n: number) => (n / parcState.total) * 100;
    return { operational: p(parcState.operational), maintenance: p(parcState.maintenance), faulty: p(parcState.faulty) };
  }, []);

  const exportBilan = () => {
    const lignes = [
      ['Indicateur', 'Valeur'],
      ['Équipements inventoriés', String(parcState.total)],
      ['Équipements opérationnels', String(parcState.operational)],
      ['En maintenance', String(parcState.maintenance)],
      ['En panne', String(parcState.faulty)],
      ['Disponibilité du parc', '91,1 %'],
      ['Incidents ce mois', '18'],
      ['Maintenances en retard', '2'],
      [],
      ['Mois', 'Déclarés', 'Résolus'],
      ...monthlyIncidents.map((m) => [m.month, String(m.reported), String(m.resolved)]),
    ];
    const csv = '\uFEFF' + lignes.map((l) => l.join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `isetCare-bilan-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    window.setTimeout(() => setExported(false), 2500);
  };

  const maxIncidents = Math.max(...monthlyIncidents.map((m) => m.reported));

  return (
    <div className="overview">
      <header className="overview-head">
        <div>
          <p className="eyebrow">ESPACE ADMINISTRATEUR</p>
          <h1>Vue d’ensemble</h1>
          <p className="overview-intro">
            Bonjour, bienvenue sur votre tableau de bord. PILOTAGE · ISET Radès · {today}.
          </p>
        </div>
        <button type="button" className="btn export-btn" onClick={exportBilan}>
          <Download size={16} /> {exported ? 'Bilan exporté' : 'Exporter le bilan'}
        </button>
      </header>

      <section className="summary-grid" aria-label="Indicateurs du parc">
        {summaryCards.map((card) => {
          const Icon = SUMMARY_ICONS[card.icon];
          return (
            <button key={card.key} type="button" className={`summary-card tone-${card.tone}`} onClick={() => navigate(
              card.key === 'maintenances' ? '/maintenances' : card.key === 'incidents' ? '/reclamations' : '/equipements',
            )}>
              <span className="summary-icon"><Icon size={18} strokeWidth={1.9} /></span>
              <span className="summary-label">{card.label}</span>
              <span className="summary-value">{card.value}</span>
              <span className="summary-hint">{card.hint}</span>
            </button>
          );
        })}
      </section>

      <section className="overview-grid">
        <article className="panel-card incidents-panel">
          <div className="panel-head">
            <div>
              <h2>Incidents &amp; résolution</h2>
              <p>Déclarés et résolus sur les six derniers mois</p>
            </div>
            <div className="chart-legend">
              <span><i className="legend-blue" /> Déclarés</span>
              <span><i className="legend-cyan" /> Résolus</span>
            </div>
          </div>
          <div className="grouped-bars" role="img" aria-label="Comparaison mensuelle des incidents déclarés et résolus">
            {monthlyIncidents.map((m) => (
              <div className="bar-group" key={m.month}>
                <div className="bar-pair">
                  <span className="bar blue" style={{ height: `${(m.reported / maxIncidents) * 100}%` }} title={`${m.reported} déclarés`} />
                  <span className="bar cyan" style={{ height: `${(m.resolved / maxIncidents) * 100}%` }} title={`${m.resolved} résolus`} />
                </div>
                <span className="bar-label">{m.month}</span>
              </div>
            ))}
          </div>
          <div className="panel-foot-note">18 incidents déclarés en novembre · 15 résolus · 3 en cours de traitement.</div>
        </article>

        <article className="panel-card parc-panel">
          <div className="panel-head">
            <div>
              <h2>État du parc</h2>
              <p>Répartition des {parcState.total} équipements</p>
            </div>
          </div>
          <div className="donut-wrap">
            <div
              className="donut"
              role="img"
              aria-label={`${parcState.operational} opérationnels, ${parcState.maintenance} en maintenance, ${parcState.faulty} en panne`}
              style={{
                background: `conic-gradient(var(--primary) 0 ${parts.operational}%, var(--accent) ${parts.operational}% ${parts.operational + parts.maintenance}%, #f0b429 ${parts.operational + parts.maintenance}% 100%)`,
              }}
            >
              <div className="donut-center">
                <strong>{parcState.total}</strong>
                <span>équipements</span>
              </div>
            </div>
            <ul className="donut-legend">
              <li><i className="dot-blue" /><span>Opérationnels</span><strong>{parcState.operational}</strong><small>{parts.operational.toFixed(1)} %</small></li>
              <li><i className="dot-cyan" /><span>En maintenance</span><strong>{parcState.maintenance}</strong><small>{parts.maintenance.toFixed(1)} %</small></li>
              <li><i className="dot-amber" /><span>En panne</span><strong>{parcState.faulty}</strong><small>{parts.faulty.toFixed(1)} %</small></li>
            </ul>
          </div>
          <div className="progress-block">
            <div className="progress-head"><span>Maintenance préventive</span><strong>{parcState.preventiveProgress} %</strong></div>
            <div className="progress-track"><i style={{ width: `${parcState.preventiveProgress}%` }} /></div>
            <p>Objectif annuel du campus : 100 % des échéances réalisées.</p>
          </div>
        </article>

        <article className="panel-card recent-panel">
          <div className="panel-head">
            <div>
              <h2>Incidents récents</h2>
              <p>Derniers signalements enregistrés sur le campus</p>
            </div>
            <Link to="/reclamations" className="panel-link">Tout voir <ChevronRight size={15} /></Link>
          </div>
          <div className="incident-list">
            {recentIncidents.map((incident) => {
              const Icon = INCIDENT_ICONS[incident.icon];
              return (
                <button key={incident.id} type="button" className="incident-row" onClick={() => navigate('/reclamations')}>
                  <span className="incident-icon"><Icon size={18} strokeWidth={1.8} /></span>
                  <span className="incident-main">
                    <strong>{incident.equipment}</strong>
                    <span className="incident-desc">{incident.description}</span>
                  </span>
                  <span className="incident-meta">
                    <span className="incident-ref">{incident.reference}</span>
                    <span>{incident.location} · {incident.time}</span>
                  </span>
                  <span className={`status-pill status-${incident.status.toLowerCase()}`}>{STATUS_LABELS[incident.status]}</span>
                </button>
              );
            })}
          </div>
        </article>

        <aside className="panel-card attention-panel">
          <div className="panel-head">
            <div>
              <h2>À votre attention</h2>
              <p>Actions recommandées</p>
            </div>
          </div>
          <ul className="attention-list">
            {attentionItems.map((item) => {
              const Icon = ATTENTION_ICONS[item.icon];
              return (
                <li key={item.title} className={`attention-item tone-${item.tone}`}>
                  <span className="attention-icon"><Icon size={16} strokeWidth={1.9} /></span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.detail}</p>
                    <Link to={item.to}>{item.action} <ArrowRight size={13} /></Link>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="ai-advisory">
            <Lightbulb size={16} />
            <div>
              <strong>Suggestion IA — validation humaine requise</strong>
              <p>Les catégories, priorités, diagnostics et recommandations de remplacement sont des propositions : un technicien doit les confirmer avant toute décision.</p>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
