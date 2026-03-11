import React, { useMemo, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

const STEPS = [
  'Profil de l’entreprise',
  'Cible',
  'Objectifs',
  'Simulation'
];

const INDUSTRIES = [
  'Grande distribution & commerce de défense',
  'E-commerce & vente en ligne',
  'Industrie & fabrication',
  'Entreprises du bâtiment',
  'Matériaux de construction & négoce',
  'Conseil, expertise comptable & juridique',
  'Agence de communication & marketing',
  'SSII & entreprises IT',
  'Startups & nouvelles technologies',
  'Hôtellerie, restauration & traiteurs',
  'Agence de voyage & tourisme',
  'Mode, luxe & cosmétique',
  'Artisanat & commerce local',
  'Cliniques, cabinets médicaux & paramédicaux',
  'Instituts de beauté, bien-être & sport',
  'EHPAD & services aux personnes âgées',
  'Écoles, universités & centre de formation',
  'Coaching & formation professionnelle',
  'Garages & concessions automobiles',
  'Transport & logistique',
  'Mobilité & location de véhicules',
  'Agence immobilières',
  'Syndics & gestion immobilière'
];

const PRIMARY_TARGETS = [
  'B2B Grands Comptes',
  'B2B PME/Startups',
  'B2C Premium',
  'B2C Grand Public'
];

const GOALS = [
  'Notoriété de marque',
  'Génération de leads',
  'Fidélisation client',
  'Lancement produit/service',
  'Recrutement de talents',
  'Crise/Réputation'
];

const CHANNELS = [
  'SEO/Content',
  'SEA/Paid Social',
  'Relations Presse / RP',
  'Événementiel',
  'Réseaux Sociaux Organiques',
  'Email Marketing',
  'Branding / Design'
];

const CHANNEL_COLORS = [
  '#2563EB',
  '#22C55E',
  '#F97316',
  '#E11D48',
  '#0EA5E9',
  '#A855F7',
  '#FACC15'
];

const INDUSTRY_PCTS = {
  'Grande distribution & commerce de défense': { min: 0.08, max: 0.15 },
  'E-commerce & vente en ligne': { min: 0.08, max: 0.15 },
  'Industrie & fabrication': { min: 0.03, max: 0.06 },
  'Entreprises du bâtiment': { min: 0.03, max: 0.06 },
  'Matériaux de construction & négoce': { min: 0.03, max: 0.06 },
  'Conseil, expertise comptable & juridique': { min: 0.05, max: 0.1 },
  'Agence de communication & marketing': { min: 0.15, max: 0.25 },
  'SSII & entreprises IT': { min: 0.15, max: 0.25 },
  'Startups & nouvelles technologies': { min: 0.15, max: 0.25 },
  'Hôtellerie, restauration & traiteurs': { min: 0.06, max: 0.12 },
  'Agence de voyage & tourisme': { min: 0.06, max: 0.12 },
  'Mode, luxe & cosmétique': { min: 0.18, max: 0.3 },
  'Artisanat & commerce local': { min: 0.05, max: 0.1 },
  'Cliniques, cabinets médicaux & paramédicaux': { min: 0.04, max: 0.08 },
  'Instituts de beauté, bien-être & sport': { min: 0.06, max: 0.12 },
  'EHPAD & services aux personnes âgées': { min: 0.04, max: 0.08 },
  'Écoles, universités & centre de formation': { min: 0.04, max: 0.08 },
  'Coaching & formation professionnelle': { min: 0.05, max: 0.1 },
  'Garages & concessions automobiles': { min: 0.06, max: 0.12 },
  'Transport & logistique': { min: 0.03, max: 0.06 },
  'Mobilité & location de véhicules': { min: 0.06, max: 0.12 },
  'Agence immobilières': { min: 0.06, max: 0.12 },
  'Syndics & gestion immobilière': { min: 0.06, max: 0.12 }
};

const BASE_CHANNEL_WEIGHTS = {
  'SEO/Content': 18,
  'SEA/Paid Social': 22,
  'Relations Presse / RP': 10,
  'Événementiel': 15,
  'Réseaux Sociaux Organiques': 15,
  'Email Marketing': 10,
  'Branding / Design': 10
};

const formatCurrency = (value) =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0
  }).format(value);

const applyTargetAdjustments = (weights, target, factor = 1) => {
  if (!target) return weights;
  const w = { ...weights };

  const mult = (channel, delta) => {
    if (!w[channel]) return;
    w[channel] = w[channel] * (1 + (delta * factor) / 100);
  };

  if (target === 'B2B Grands Comptes') {
    mult('Événementiel', 20);
    mult('Relations Presse / RP', 15);
    mult('SEA/Paid Social', -20);
  }

  if (target === 'B2B PME/Startups') {
    mult('SEA/Paid Social', 20);
    mult('SEO/Content', 15);
  }

  if (target === 'B2C Premium') {
    mult('Branding / Design', 25);
    mult('Relations Presse / RP', 15);
  }

  if (target === 'B2C Grand Public') {
    mult('SEA/Paid Social', 25);
    mult('Email Marketing', 10);
  }

  return w;
};

const computePriorityScores = (weights, goals) => {
  const scores = {};
  CHANNELS.forEach((c) => {
    scores[c] = (weights[c] || 0) / 10;
  });

  const add = (channel, value) => {
    scores[channel] = (scores[channel] || 0) + value;
  };

  if (goals.includes('Notoriété de marque')) {
    add('Branding / Design', 4);
    add('Réseaux Sociaux Organiques', 3);
    add('Relations Presse / RP', 3);
    add('Événementiel', 2);
  }

  if (goals.includes('Génération de leads')) {
    add('SEA/Paid Social', 4);
    add('SEO/Content', 3);
    add('Email Marketing', 3);
    add('Réseaux Sociaux Organiques', 2);
  }

  if (goals.includes('Fidélisation client')) {
    add('Email Marketing', 4);
    add('Réseaux Sociaux Organiques', 3);
  }

  if (goals.includes('Lancement produit/service')) {
    add('Événementiel', 4);
    add('Relations Presse / RP', 3);
    add('SEA/Paid Social', 3);
    add('Branding / Design', 2);
  }

  if (goals.includes('Recrutement de talents')) {
    add('Relations Presse / RP', 3);
    add('Réseaux Sociaux Organiques', 3);
    add('Branding / Design', 2);
  }

  if (goals.includes('Crise/Réputation')) {
    add('Relations Presse / RP', 5);
    add('Branding / Design', 3);
    add('Email Marketing', 2);
  }

  const values = Object.values(scores);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;

  const thresholds = {};
  CHANNELS.forEach((c) => {
    const normalized = (scores[c] - min) / range;
    if (normalized >= 0.66) thresholds[c] = 'Élevée';
    else if (normalized >= 0.33) thresholds[c] = 'Moyenne';
    else thresholds[c] = 'Faible';
  });

  return thresholds;
};

const isValidUrl = (value) => {
  if (!value) return false;
  try {
    const url = new URL(value.startsWith('http') ? value : `https://${value}`);
    return !!url.hostname;
  } catch {
    return false;
  }
};

const App = () => {
  const [step, setStep] = useState(1);

  const [profile, setProfile] = useState({
    name: '',
    website: '',
    industry: '',
    turnover: ''
  });

  const [audience, setAudience] = useState({
    primary: '',
    secondary: '',
    geo: ''
  });

  const [goals, setGoals] = useState([]);
  const [touched, setTouched] = useState({});

  const handleNext = () => {
    if (step === 1) {
      setTouched((t) => ({ ...t, step1: true }));
      if (!profile.name || !profile.industry || !profile.turnover || !isValidUrl(profile.website)) {
        return;
      }
    }
    if (step === 2) {
      setTouched((t) => ({ ...t, step2: true }));
      if (!audience.primary || !audience.geo) {
        return;
      }
    }
    if (step === 3) {
      setTouched((t) => ({ ...t, step3: true }));
      if (!goals.length) {
        return;
      }
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handleBack = () => {
    setStep((s) => Math.max(1, s - 1));
  };

  const toggleGoal = (label) => {
    setGoals((current) =>
      current.includes(label)
        ? current.filter((g) => g !== label)
        : [...current, label]
    );
  };

  const {
    budgetMin,
    budgetMax,
    channelData,
    channelPriorities
  } = useMemo(() => {
    if (!profile.industry || !profile.turnover) {
      return {
        budgetMin: 0,
        budgetMax: 0,
        channelData: [],
        channelPriorities: {}
      };
    }

    const pct = INDUSTRY_PCTS[profile.industry];
    const ca = Number(profile.turnover) || 0;
    const baseMin = ca * (pct?.min ?? 0.05);
    const baseMax = ca * (pct?.max ?? 0.1);

    let weights = { ...BASE_CHANNEL_WEIGHTS };
    weights = applyTargetAdjustments(weights, audience.primary, 1);
    weights = applyTargetAdjustments(weights, audience.secondary, 0.5);

    const totalWeight = Object.values(weights).reduce(
      (sum, v) => sum + v,
      0
    );
    const normalized = {};

    CHANNELS.forEach((channel) => {
      const w = weights[channel] ?? 0;
      normalized[channel] = totalWeight ? w / totalWeight : 0;
    });

    const data = CHANNELS.map((channel) => {
      const weight = normalized[channel];
      const min = baseMin * weight;
      const max = baseMax * weight;
      return {
        name: channel,
        value: Math.round((min + max) / 2),
        min,
        max
      };
    });

    const priorities = computePriorityScores(normalized, goals);

    return {
      budgetMin: baseMin,
      budgetMax: baseMax,
      channelData: data,
      channelPriorities: priorities
    };
  }, [profile.industry, profile.turnover, audience.primary, audience.secondary, goals]);

  const progress = (step / 4) * 100;

  const showStep1Errors = touched.step1;
  const showStep2Errors = touched.step2;
  const showStep3Errors = touched.step3;

  return (
    <div className="min-h-screen flex bg-lightgray">
      <aside className="hidden md:flex w-72 bg-navy text-white flex-col justify-between py-8 px-6">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="h-12 w-12 rounded-full bg-white/5 flex items-center justify-center overflow-hidden">
              <img
                src="/logo-agence-360-white.png"
                alt="Agence Communication 360"
                className="h-10 w-10 object-contain"
              />
            </div>
            <div>
              <p className="font-semibold text-sm tracking-wide">
                Simulateur Budget Com
              </p>
              <p className="text-xs text-slate-300">
                Agence communication 360
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {STEPS.map((label, index) => {
              const current = index + 1;
              const isActive = current === step;
              const isDone = current < step;
              return (
                <div key={label} className="flex items-center gap-3">
                  <div
                    className={[
                      'h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium border',
                      isActive
                        ? 'bg-electric border-electric'
                        : isDone
                          ? 'bg-emerald-500 border-emerald-500'
                          : 'border-slate-500 text-slate-300'
                    ].join(' ')}
                  >
                    {current}
                  </div>
                  <div>
                    <p
                      className={[
                        'text-sm',
                        isActive
                          ? 'text-white'
                          : isDone
                            ? 'text-emerald-300'
                            : 'text-slate-300'
                      ].join(' ')}
                    >
                      {label}
                    </p>
                    <p className="text-xs text-slate-400">
                      {current}/4
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-xs text-slate-400 space-y-1">
          <p>
            Estimations indicatives à partir de benchmarks sectoriels.
          </p>
          <p>
            Pensez à adapter la recommandation à votre contexte
            spécifique.
          </p>
        </div>
      </aside>

      <main className="flex-1 flex flex-col">
        <header className="w-full bg-white border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
                  Simulateur de budget communication
                </p>
                <h1 className="text-lg sm:text-xl font-semibold text-navy">
                  Calculez votre budget en quelques clics
                </h1>
              </div>
              <div className="hidden sm:flex flex-col items-end text-xs text-slate-500">
                <span>Étape {step} / 4</span>
                <span className="text-slate-400">
                  Temps estimé : 3 minutes
                </span>
              </div>
            </div>

            <div className="mt-4 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-electric transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </header>

        <section className="flex-1">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 md:p-8 animate-fadeIn">
              {step === 1 && (
                <div className="space-y-6">
                  <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-navy">
                      Profil de l’entreprise
                    </h2>
                    <p className="text-sm text-slate-500">
                      Ces informations servent à adapter les
                      benchmarks à votre réalité économique.
                    </p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700">
                        Nom de l’entreprise
                      </label>
                      <input
                        type="text"
                        value={profile.name}
                        onChange={(e) =>
                          setProfile((p) => ({
                            ...p,
                            name: e.target.value
                          }))
                        }
                        className="w-full rounded-lg border-slate-300 focus:border-electric focus:ring-electric text-sm"
                        placeholder="Ex : Acme Solutions"
                      />
                      {showStep1Errors && !profile.name && (
                        <p className="text-xs text-rose-600">
                          Merci de renseigner le nom de votre
                          entreprise.
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700">
                        Site web
                      </label>
                      <input
                        type="text"
                        value={profile.website}
                        onChange={(e) =>
                          setProfile((p) => ({
                            ...p,
                            website: e.target.value
                          }))
                        }
                        className="w-full rounded-lg border-slate-300 focus:border-electric focus:ring-electric text-sm"
                        placeholder="exemple.com ou https://exemple.com"
                      />
                      {showStep1Errors &&
                        !isValidUrl(profile.website) && (
                          <p className="text-xs text-rose-600">
                            Merci d’indiquer une URL valide.
                          </p>
                        )}
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700">
                        Secteur d’activité
                      </label>
                      <select
                        value={profile.industry}
                        onChange={(e) =>
                          setProfile((p) => ({
                            ...p,
                            industry: e.target.value
                          }))
                        }
                        className="w-full rounded-lg border-slate-300 focus:border-electric focus:ring-electric text-sm"
                      >
                        <option value="">
                          Sélectionnez un secteur
                        </option>
                        {INDUSTRIES.map((ind) => (
                          <option key={ind} value={ind}>
                            {ind}
                          </option>
                        ))}
                      </select>
                      {showStep1Errors && !profile.industry && (
                        <p className="text-xs text-rose-600">
                          Merci de sélectionner un secteur.
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700">
                        Chiffre d’affaires annuel (CA)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={profile.turnover}
                        onChange={(e) =>
                          setProfile((p) => ({
                            ...p,
                            turnover: e.target.value
                          }))
                        }
                        className="w-full rounded-lg border-slate-300 focus:border-electric focus:ring-electric text-sm"
                        placeholder="Ex : 750000"
                      />
                      {showStep1Errors &&
                        (!profile.turnover ||
                          Number(profile.turnover) <= 0) && (
                        <p className="text-xs text-rose-600">
                          Merci d’indiquer un CA annuel valide (en €).
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-navy">
                      Cibles prioritaires
                    </h2>
                    <p className="text-sm text-slate-500">
                      La répartition du budget par canal dépend de vos
                      audiences clés.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-slate-700">
                        Cible principale
                      </p>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {PRIMARY_TARGETS.map((target) => {
                          const isSelected =
                            audience.primary === target;
                          return (
                            <button
                              key={target}
                              type="button"
                              onClick={() =>
                                setAudience((a) => ({
                                  ...a,
                                  primary: target
                                }))
                              }
                              className={[
                                'flex items-start gap-3 rounded-xl border px-3 py-3 text-left text-sm transition',
                                isSelected
                                  ? 'border-electric bg-blue-50/60 text-navy shadow-sm'
                                  : 'border-slate-200 hover:border-electric/60 hover:bg-slate-50'
                              ].join(' ')}
                            >
                              <div
                                className={[
                                  'mt-1 h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold',
                                  isSelected
                                    ? 'bg-electric text-white'
                                    : 'bg-slate-100 text-slate-600'
                                ].join(' ')}
                              >
                                {target.startsWith('B2B')
                                  ? 'B2B'
                                  : 'B2C'}
                              </div>
                              <div>
                                <p className="font-medium">
                                  {target}
                                </p>
                                <p className="text-xs text-slate-500">
                                  Canal mix adapté à cette audience.
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      {showStep2Errors && !audience.primary && (
                        <p className="text-xs text-rose-600">
                          Merci de sélectionner une cible principale.
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium text-slate-700">
                        Cible secondaire (optionnel)
                      </p>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {PRIMARY_TARGETS.map((target) => {
                          const isSelected =
                            audience.secondary === target;
                          return (
                            <button
                              key={target}
                              type="button"
                              onClick={() =>
                                setAudience((a) => ({
                                  ...a,
                                  secondary:
                                    isSelected ? '' : target
                                }))
                              }
                              className={[
                                'flex items-start gap-3 rounded-xl border px-3 py-3 text-left text-sm transition',
                                isSelected
                                  ? 'border-emerald-500 bg-emerald-50 text-navy shadow-sm'
                                  : 'border-slate-200 hover:border-emerald-400/60 hover:bg-slate-50'
                              ].join(' ')}
                            >
                              <div
                                className={[
                                  'mt-1 h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold',
                                  isSelected
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-slate-100 text-slate-600'
                                ].join(' ')}
                              >
                                {target.startsWith('B2B')
                                  ? 'B2B'
                                  : 'B2C'}
                              </div>
                              <div>
                                <p className="font-medium">
                                  {target}
                                </p>
                                <p className="text-xs text-slate-500">
                                  Optionnel : permet d’affiner la
                                  répartition.
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700">
                        Périmètre géographique
                      </label>
                      <select
                        value={audience.geo}
                        onChange={(e) =>
                          setAudience((a) => ({
                            ...a,
                            geo: e.target.value
                          }))
                        }
                        className="w-full max-w-xs rounded-lg border-slate-300 focus:border-electric focus:ring-electric text-sm"
                      >
                        <option value="">
                          Sélectionnez un périmètre
                        </option>
                        <option value="Local">Local</option>
                        <option value="Régional">Régional</option>
                        <option value="National">National</option>
                        <option value="International">
                          International
                        </option>
                      </select>
                      {showStep2Errors && !audience.geo && (
                        <p className="text-xs text-rose-600">
                          Merci de sélectionner un périmètre
                          géographique.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-navy">
                      Objectifs de communication
                    </h2>
                    <p className="text-sm text-slate-500">
                      Sélectionnez les objectifs prioritaires pour
                      orienter les canaux à privilégier.
                    </p>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {GOALS.map((goalLabel) => {
                      const active = goals.includes(goalLabel);
                      return (
                        <button
                          key={goalLabel}
                          type="button"
                          onClick={() => toggleGoal(goalLabel)}
                          className={[
                            'rounded-xl border px-3 py-3 text-left text-sm transition flex flex-col gap-1',
                            active
                              ? 'border-electric bg-blue-50/70 text-navy shadow-sm'
                              : 'border-slate-200 hover:border-electric/60 hover:bg-slate-50'
                          ].join(' ')}
                        >
                          <span className="font-medium">
                            {goalLabel}
                          </span>
                          <span className="text-xs text-slate-500">
                            Cliquez pour{' '}
                            {active ? 'retirer' : 'ajouter'} cet
                            objectif.
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {showStep3Errors && !goals.length && (
                    <p className="text-xs text-rose-600">
                      Merci de sélectionner au moins un objectif.
                    </p>
                  )}
                </div>
              )}

              {step === 4 && (
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold text-navy">
                        Simulation de budget
                      </h2>
                      <p className="text-sm text-slate-500">
                        Résultats basés sur votre secteur, votre CA
                        et vos objectifs.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center justify-center rounded-lg bg-navy px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-electric"
                    >
                      Générer mon budget (PDF)
                    </button>
                  </div>

                  <div className="grid lg:grid-cols-3 gap-6 items-start">
                    <div className="lg:col-span-1 space-y-4">
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
                          Budget recommandé
                        </p>
                        <p className="text-xl font-semibold text-navy">
                          {budgetMin && budgetMax
                            ? `${formatCurrency(
                                budgetMin
                              )} – ${formatCurrency(
                                budgetMax
                              )} / an`
                            : 'Complétez les étapes précédentes'}
                        </p>
                        {profile.industry && profile.turnover && (
                          <p className="mt-2 text-xs text-slate-500">
                            Basé sur{' '}
                            <span className="font-medium">
                              {profile.industry.toLowerCase()}
                            </span>{' '}
                            et un CA annuel de{' '}
                            <span className="font-medium">
                              {formatCurrency(
                                Number(profile.turnover) || 0
                              )}
                            </span>
                            .
                          </p>
                        )}
                      </div>

                      <div className="rounded-2xl border border-slate-200 px-4 py-3 text-xs text-slate-600 bg-white">
                        <p className="font-medium mb-1">
                          Rappel de vos paramètres
                        </p>
                        <ul className="space-y-1">
                          <li>
                            <span className="text-slate-500">
                              Cibles :
                            </span>{' '}
                            <span className="font-medium">
                              {audience.primary || '—'}
                            </span>
                            {audience.secondary && (
                              <span className="text-slate-500">
                                {' '}
                                (+ {audience.secondary})
                              </span>
                            )}
                          </li>
                          <li>
                            <span className="text-slate-500">
                              Périmètre :
                            </span>{' '}
                            <span className="font-medium">
                              {audience.geo || '—'}
                            </span>
                          </li>
                          <li>
                            <span className="text-slate-500">
                              Objectifs :
                            </span>{' '}
                            {goals.length ? (
                              <span className="font-medium">
                                {goals.join(', ')}
                              </span>
                            ) : (
                              '—'
                            )}
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div className="lg:col-span-2 space-y-4">
                      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 h-72">
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-3">
                          Répartition par canal
                        </p>
                        {channelData.length ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={channelData}
                                dataKey="value"
                                nameKey="name"
                                innerRadius="55%"
                                outerRadius="85%"
                                paddingAngle={3}
                              >
                                {channelData.map((entry, index) => (
                                  <Cell
                                    key={entry.name}
                                    fill={
                                      CHANNEL_COLORS[
                                        index % CHANNEL_COLORS.length
                                      ]
                                    }
                                  />
                                ))}
                              </Pie>
                              <Tooltip
                                formatter={(v) => formatCurrency(v)}
                              />
                              <Legend
                                layout="horizontal"
                                verticalAlign="bottom"
                                align="center"
                                iconType="circle"
                                iconSize={8}
                                wrapperStyle={{ fontSize: 11 }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        ) : (
                          <div className="h-full flex items-center justify-center text-xs text-slate-400">
                            Complétez les étapes précédentes pour
                            afficher la répartition par canal.
                          </div>
                        )}
                      </div>

                      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                            Détail par canal
                          </p>
                          <p className="text-xs text-slate-400">
                            Montants indicatifs par an
                          </p>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="min-w-full text-xs">
                            <thead className="bg-slate-50">
                              <tr>
                                <th className="px-4 py-2 text-left font-medium text-slate-600">
                                  Canal
                                </th>
                                <th className="px-4 py-2 text-right font-medium text-slate-600">
                                  Budget min
                                </th>
                                <th className="px-4 py-2 text-right font-medium text-slate-600">
                                  Budget max
                                </th>
                                <th className="px-4 py-2 text-right font-medium text-slate-600">
                                  Priorité
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {CHANNELS.map((channel, index) => {
                                const row = channelData.find(
                                  (c) => c.name === channel
                                );
                                const priority =
                                  channelPriorities[channel];
                                return (
                                  <tr
                                    key={channel}
                                    className={
                                      index % 2 === 0
                                        ? 'bg-white'
                                        : 'bg-slate-50/60'
                                    }
                                  >
                                    <td className="px-4 py-2 whitespace-nowrap">
                                      <span className="inline-flex items-center gap-2">
                                        <span
                                          className="h-2 w-2 rounded-full"
                                          style={{
                                            backgroundColor:
                                              CHANNEL_COLORS[
                                                index %
                                                  CHANNEL_COLORS.length
                                              ]
                                          }}
                                        />
                                        <span className="text-slate-700">
                                          {channel}
                                        </span>
                                      </span>
                                    </td>
                                    <td className="px-4 py-2 text-right text-slate-700">
                                      {row
                                        ? formatCurrency(row.min)
                                        : '—'}
                                    </td>
                                    <td className="px-4 py-2 text-right text-slate-700">
                                      {row
                                        ? formatCurrency(row.max)
                                        : '—'}
                                    </td>
                                    <td className="px-4 py-2 text-right">
                                      {priority ? (
                                        <span
                                          className={[
                                            'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium',
                                            priority === 'Élevée'
                                              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                                              : priority === 'Moyenne'
                                                ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                                                : 'bg-slate-100 text-slate-700 ring-1 ring-slate-200'
                                          ].join(' ')}
                                        >
                                          {priority}
                                        </span>
                                      ) : (
                                        '—'
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-500">
                        Ces estimations sont basées sur les benchmarks
                        sectoriels. Contactez un expert pour un audit
                        personnalisé.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-200">
                <div className="text-xs text-slate-500">
                  {step < 4 ? (
                    <span>
                      Étape {step}/4 —{' '}
                      <span className="text-slate-400">
                        Vous pouvez revenir en arrière à tout
                        moment.
                      </span>
                    </span>
                  ) : (
                    <span>
                      Simulation prête —{' '}
                      <span className="text-slate-400">
                        exportez en PDF ou ajustez vos paramètres.
                      </span>
                    </span>
                  )}
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleBack}
                    disabled={step === 1}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Retour
                  </button>
                  {step < 4 && (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center justify-center rounded-lg bg-electric px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-electric"
                    >
                      Suivant
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;

