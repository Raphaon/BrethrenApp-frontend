'use client';

import { useMemo, useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Chip,
  Divider,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  ArrowLeftRight,
  BarChart2,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Church,
  ClipboardList,
  CreditCard,
  FolderInput,
  Globe,
  HandCoins,
  HelpCircle,
  Home,
  Key,
  Map,
  Megaphone,
  MessageSquare,
  Music,
  Newspaper,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  Wallet,
  Workflow,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';

type ModuleDoc = {
  title: string;
  category: string;
  icon: React.ElementType;
  summary: string;
  useWhen: string[];
  mainActions: string[];
  tips: string[];
  accessNote?: string;
  keywords: string[];
};

const gettingStarted = [
  {
    title: '1. Preparer votre espace',
    text: "Renseignez le nom de l'eglise, les coordonnees, le logo et les informations visibles par vos equipes.",
  },
  {
    title: '2. Creer la structure',
    text: 'Ajoutez les regions, districts, assemblees et lieux de culte avant de rattacher les membres.',
  },
  {
    title: '3. Ajouter les personnes',
    text: 'Enregistrez les membres, pasteurs, responsables, visiteurs et leurs informations utiles.',
  },
  {
    title: '4. Organiser les equipes',
    text: 'Creez les ministeres, groupes, programmes et affectations pour clarifier qui fait quoi.',
  },
  {
    title: '5. Communiquer',
    text: 'Publiez annonces, actualites, circulaires et evenements pour garder tout le monde informe.',
  },
  {
    title: '6. Suivre et ameliorer',
    text: "Consultez presences, statistiques, finances et journal d'activite pour piloter avec confiance.",
  },
];

const moduleDocs: ModuleDoc[] = [
  {
    title: 'Tableau de bord',
    category: 'Accueil',
    icon: BarChart2,
    summary: "C'est l'ecran de synthese. Il affiche les informations importantes auxquelles votre compte a acces.",
    useWhen: [
      "Vous voulez voir rapidement l'etat general de l'eglise.",
      'Vous voulez retrouver les dernieres activites, alertes ou chiffres importants.',
    ],
    mainActions: [
      'Consulter les indicateurs principaux.',
      'Acceder rapidement aux modules les plus utiles.',
      'Suivre les elements recents sans parcourir tout le menu.',
    ],
    tips: [
      'Si une information manque, verifiez que votre compte a la permission correspondante.',
      'Le tableau de bord doit servir de point de depart quotidien, pas de remplacement aux rapports detailles.',
    ],
    keywords: ['dashboard', 'accueil', 'synthese', 'statistiques'],
  },
  {
    title: 'Espace de travail et parametres',
    category: 'Configuration',
    icon: Settings,
    summary: "Ce module rassemble les reglages generaux de votre espace BrethenApp.",
    useWhen: [
      "Vous demarrez une nouvelle eglise ou communaute dans l'application.",
      'Vous devez modifier les informations officielles, les preferences ou les reglages globaux.',
    ],
    mainActions: [
      "Mettre a jour le nom, l'adresse et les informations de contact.",
      'Ajouter ou remplacer le logo.',
      'Verifier les reglages utilises par les autres modules.',
    ],
    tips: [
      'Gardez ces informations simples et officielles, car elles peuvent etre reutilisees ailleurs.',
      'Limitez les modifications de configuration aux personnes responsables.',
    ],
    accessNote: "Accessible selon les droits de gestion de l'espace.",
    keywords: ['settings', 'parametres', 'tenant', 'configuration', 'logo'],
  },
  {
    title: 'Regions, districts, assemblees et lieux de culte',
    category: 'Structure',
    icon: Globe,
    summary: "Ces modules decrivent l'organisation territoriale de l'eglise.",
    useWhen: [
      'Vous voulez classer les membres et activites par zone ou assemblee.',
      'Vous devez creer une nouvelle assemblee ou un nouveau lieu de reunion.',
    ],
    mainActions: [
      'Creer les regions, puis les districts, puis les assemblees.',
      'Ajouter les lieux de culte ou points de predication.',
      'Rattacher les personnes et les evenements au bon niveau.',
    ],
    tips: [
      'Commencez toujours par le niveau le plus haut avant de creer les elements enfants.',
      "Evitez de supprimer une structure qui contient encore des elements rattaches : deplacez-les d'abord.",
    ],
    keywords: ['regions', 'districts', 'assemblees', 'lieux', 'structure', 'territoire'],
  },
  {
    title: 'Membres',
    category: 'Personnes',
    icon: Users,
    summary: "Le registre des membres contient les personnes rattachees a l'eglise.",
    useWhen: [
      'Vous voulez ajouter, corriger ou retrouver une fiche membre.',
      'Vous devez suivre les coordonnees, la situation ou les rattachements.',
    ],
    mainActions: [
      'Creer une fiche membre.',
      "Mettre a jour les informations de contact et d'appartenance.",
      'Filtrer, rechercher et consulter les details.',
      'Utiliser import/export pour les mises a jour en volume.',
    ],
    tips: [
      'Saisissez les emails et telephones avec attention : ils servent souvent aux invitations et communications.',
      'Utilisez les filtres avant de creer une nouvelle fiche pour eviter les doublons.',
    ],
    keywords: ['membres', 'personnes', 'registre', 'contacts', 'import', 'export'],
  },
  {
    title: 'Import / Export membres',
    category: 'Personnes',
    icon: FolderInput,
    summary: "Ce module aide a charger ou recuperer une liste de membres sous forme de fichier.",
    useWhen: [
      'Vous migrez depuis un ancien fichier Excel.',
      'Vous voulez corriger beaucoup de fiches en une seule operation.',
      'Vous devez conserver une copie de travail pour controle.',
    ],
    mainActions: [
      'Importer une liste preparee.',
      'Exporter les membres existants.',
      'Verifier les erreurs de format avant validation.',
    ],
    tips: [
      'Gardez les colonnes du modele fourni pour eviter les erreurs.',
      'Testez un petit fichier avant un import massif.',
    ],
    keywords: ['import', 'export', 'excel', 'fichier', 'membres'],
  },
  {
    title: 'Pasteurs, visiteurs et affectations',
    category: 'Personnes',
    icon: UserCheck,
    summary: "Ces modules permettent de suivre les responsables, les nouveaux visiteurs et les affectations de service.",
    useWhen: [
      'Vous accueillez de nouvelles personnes et voulez garder un suivi.',
      'Vous devez rattacher un intervenant, un responsable ou un pasteur a une assemblee ou une activite.',
    ],
    mainActions: [
      'Ajouter un pasteur ou un visiteur.',
      'Renseigner les coordonnees et le rattachement.',
      'Affecter une personne a une responsabilite ou une activite.',
    ],
    tips: [
      'Pour un visiteur, notez le contexte de la premiere visite afin de faciliter le suivi.',
      "Pour une affectation, verifiez que la personne existe deja dans l'application.",
    ],
    keywords: ['pasteurs', 'visiteurs', 'affectations', 'responsables'],
  },
  {
    title: 'Ministeres, groupes et programmes',
    category: 'Organisation',
    icon: Music,
    summary: "Ces modules structurent la vie interne : chorale, jeunesse, enseignement, equipes, cellules et programmes.",
    useWhen: [
      'Vous voulez organiser les personnes par equipe ou service.',
      'Vous preparez une activite recurrente ou un programme de ministere.',
    ],
    mainActions: [
      'Creer un ministere ou un groupe.',
      'Ajouter des membres au bon endroit.',
      'Definir les responsables et les informations pratiques.',
      'Planifier ou suivre les programmes associes.',
    ],
    tips: [
      'Nommez les groupes avec des termes comprehensibles pour les utilisateurs.',
      'Gardez les responsables a jour pour que les notifications et suivis restent utiles.',
    ],
    keywords: ['ministeres', 'groupes', 'programmes', 'equipes', 'organisation'],
  },
  {
    title: 'Transferts',
    category: 'Organisation',
    icon: ArrowLeftRight,
    summary: "Le module Transferts sert a deplacer une personne entre assemblees ou structures tout en gardant une trace.",
    useWhen: [
      "Un membre change d'assemblee.",
      'Vous voulez conserver un historique clair des mouvements.',
    ],
    mainActions: [
      'Creer une demande ou un enregistrement de transfert.',
      "Choisir la structure de depart et la structure d'arrivee.",
      'Suivre le statut du transfert.',
    ],
    tips: [
      'Verifiez le rattachement actuel avant de valider.',
      'Ajoutez une note courte si le transfert demande un suivi pastoral ou administratif.',
    ],
    keywords: ['transferts', 'deplacement', 'assemblee', 'historique'],
  },
  {
    title: 'Annonces',
    category: 'Communication',
    icon: Megaphone,
    summary: "Les annonces diffusent une information claire et directe a l'eglise ou a une partie de l'eglise.",
    useWhen: [
      'Vous devez informer rapidement les membres.',
      'Vous avez une information simple : rappel, changement, consigne ou appel.',
    ],
    mainActions: [
      'Creer une annonce.',
      'Choisir le public concerne.',
      'Publier ou retirer une annonce.',
    ],
    tips: [
      "Placez l'information la plus importante au debut.",
      'Utilisez une annonce pour une information courte, et une actualite pour raconter un moment fort.',
    ],
    keywords: ['annonces', 'communication', 'message', 'publication'],
  },
  {
    title: 'Actualites',
    category: 'Communication',
    icon: Newspaper,
    summary: "Les actualites servent a publier les nouvelles, moments forts, images, videos et messages visibles par les membres.",
    useWhen: [
      "Vous voulez partager la vie de l'eglise dans l'application mobile.",
      'Vous publiez un temoignage, un resume, une photo, une video ou un message pastoral.',
    ],
    mainActions: [
      'Creer une actualite avec texte, image, video ou une combinaison.',
      'Publier, modifier ou archiver le contenu.',
      'Consulter les commentaires et reponses.',
    ],
    tips: [
      'Ecrivez un titre court et parlant.',
      'Avant de publier une photo ou une video, assurez-vous que son partage est autorise.',
      'Repondez aux commentaires importants pour garder un fil vivant et respectueux.',
    ],
    keywords: ['actualites', 'news', 'posts', 'images', 'videos', 'commentaires'],
  },
  {
    title: 'Circulaires',
    category: 'Communication',
    icon: ClipboardList,
    summary: "Les circulaires sont utiles pour les communications plus formelles ou administratives.",
    useWhen: [
      'Vous diffusez une note officielle.',
      "Vous voulez garder une trace d'une communication structuree.",
    ],
    mainActions: [
      'Creer une circulaire.',
      'Preciser le public et la date.',
      'Joindre ou decrire les consignes importantes.',
    ],
    tips: [
      'Utilisez des titres explicites : les utilisateurs doivent comprendre le sujet sans ouvrir plusieurs documents.',
      'Evitez de melanger plusieurs sujets importants dans une seule circulaire.',
    ],
    keywords: ['circulaires', 'notes', 'communication officielle'],
  },
  {
    title: 'Evenements, calendrier, planning et presences',
    category: 'Agenda',
    icon: CalendarDays,
    summary: "Ces modules aident a planifier les activites et a suivre la participation.",
    useWhen: [
      'Vous preparez un culte, une reunion, une formation ou une activite speciale.',
      'Vous voulez voir les dates importantes sous forme de calendrier.',
      'Vous devez noter les presences.',
    ],
    mainActions: [
      'Creer un evenement.',
      'Selectionner une date dans le calendrier pour creer plus vite.',
      'Ajouter des intervenants et informations pratiques.',
      'Suivre le planning de service et les presences.',
    ],
    tips: [
      'Donnez un lieu, une heure et une description courte pour eviter les confusions.',
      'Utilisez la recherche par email quand vous affectez un intervenant.',
    ],
    keywords: ['evenements', 'calendrier', 'agenda', 'planning', 'presences'],
  },
  {
    title: 'Messagerie et notifications',
    category: 'Communication',
    icon: MessageSquare,
    summary: "Ces modules centralisent les echanges et les alertes envoyees aux utilisateurs.",
    useWhen: [
      'Vous devez contacter une personne ou une equipe.',
      'Vous voulez verifier les notifications recentes.',
    ],
    mainActions: [
      'Consulter les conversations.',
      'Lire ou envoyer des messages selon les droits disponibles.',
      'Suivre les notifications importantes.',
    ],
    tips: [
      'Gardez les messages courts et precis.',
      'Pour une information officielle, preferez une annonce ou une circulaire.',
    ],
    keywords: ['messagerie', 'notifications', 'messages', 'alertes'],
  },
  {
    title: 'Finances, dons et comptes',
    category: 'Finances',
    icon: Wallet,
    summary: "Les modules financiers servent au suivi des comptes, dons, offrandes et mouvements financiers.",
    useWhen: [
      'Vous devez enregistrer ou consulter une operation financiere.',
      'Vous voulez suivre les comptes rattaches a une structure.',
    ],
    mainActions: [
      'Consulter les comptes financiers.',
      'Enregistrer ou verifier les dons et offrandes.',
      'Filtrer les donnees par periode ou structure.',
    ],
    tips: [
      "Limitez l'acces aux finances aux personnes autorisees.",
      'Ajoutez des libelles clairs pour faciliter les controles futurs.',
    ],
    accessNote: 'Module sensible : les droits doivent etre accordes avec prudence.',
    keywords: ['finances', 'dons', 'offrandes', 'comptes', 'argent'],
  },
  {
    title: 'Boutique et commandes',
    category: 'Finances',
    icon: ShoppingBag,
    summary: "La boutique permet de gerer les articles proposes et les commandes associees.",
    useWhen: [
      'Vous proposez des livres, supports, tickets ou articles.',
      'Vous voulez suivre les commandes des membres.',
    ],
    mainActions: [
      'Creer et mettre a jour des articles.',
      "Consulter les details d'une commande.",
      'Suivre le statut de traitement.',
    ],
    tips: [
      "Utilisez des noms d'articles simples.",
      'Gardez les prix et stocks a jour si vous les utilisez.',
    ],
    keywords: ['boutique', 'articles', 'commandes', 'produits'],
  },
  {
    title: 'Statistiques et cartographie',
    category: 'Rapports',
    icon: Map,
    summary: "Ces modules donnent une lecture visuelle de l'activite, des repartitions et de la presence territoriale.",
    useWhen: [
      'Vous preparez une reunion de suivi.',
      'Vous voulez comprendre les tendances ou la repartition geographique.',
    ],
    mainActions: [
      'Consulter les graphiques disponibles.',
      'Filtrer par periode ou structure.',
      'Visualiser les donnees sur la carte.',
    ],
    tips: [
      'Interpretez les chiffres avec le contexte local.',
      "Si un chiffre semble faux, verifiez d'abord les fiches sources.",
    ],
    keywords: ['statistiques', 'rapports', 'carte', 'cartographie', 'graphiques'],
  },
  {
    title: 'Utilisateurs, roles et permissions',
    category: 'Securite',
    icon: Shield,
    summary: "Ces modules determinent qui peut entrer dans l'application et ce que chaque personne peut faire.",
    useWhen: [
      'Vous invitez un nouvel administrateur ou responsable.',
      'Vous devez corriger un acces refuse ou limiter une action sensible.',
    ],
    mainActions: [
      'Creer ou inviter un utilisateur.',
      'Attribuer un role.',
      'Verifier les permissions disponibles.',
      'Retirer un acces devenu inutile.',
    ],
    tips: [
      'Donnez seulement les droits necessaires au travail de la personne.',
      'Si un utilisateur voit "Acces refuse", verifiez son role et ses permissions.',
    ],
    accessNote: 'Module reserve aux personnes chargees de la gestion des acces.',
    keywords: ['utilisateurs', 'roles', 'permissions', 'acces', 'securite'],
  },
  {
    title: "Journal d'activite",
    category: 'Securite',
    icon: Key,
    summary: "Le journal d'activite aide a comprendre ce qui s'est passe dans l'application.",
    useWhen: [
      'Vous voulez verifier une action importante.',
      'Vous cherchez a comprendre une modification ou une anomalie.',
    ],
    mainActions: [
      'Consulter les evenements enregistres.',
      "Filtrer par utilisateur, date ou type d'action si disponible.",
      'Utiliser les informations pour controler ou expliquer une situation.',
    ],
    tips: [
      'Le journal est un outil de controle, pas un espace de discussion.',
      "Conservez l'acces a ce module pour les responsables de confiance.",
    ],
    keywords: ['journal', 'audit', 'activite', 'historique', 'securite'],
  },
  {
    title: 'Abonnement',
    category: 'Gestion',
    icon: CreditCard,
    summary: "Le module Abonnement permet de suivre le forfait et les informations liees au service.",
    useWhen: [
      'Vous voulez verifier le niveau de service actif.',
      'Vous devez comprendre les limites ou options disponibles.',
    ],
    mainActions: [
      "Consulter le statut de l'abonnement.",
      'Verifier les informations utiles pour la facturation.',
      'Identifier les options a activer plus tard.',
    ],
    tips: [
      "Gardez les informations de facturation accessibles a l'administrateur principal.",
      'Pour une question commerciale, notez le nom de votre espace avant de contacter le support.',
    ],
    keywords: ['abonnement', 'facturation', 'forfait', 'service'],
  },
];

const categoryIcons: Record<string, React.ElementType> = {
  Accueil: Home,
  Configuration: Settings,
  Structure: Church,
  Personnes: UserPlus,
  Organisation: Workflow,
  Communication: Bell,
  Agenda: CalendarDays,
  Finances: HandCoins,
  Rapports: BarChart2,
  Securite: UserCog,
  Gestion: CreditCard,
};

export function DocumentationContent() {
  const [query, setQuery] = useState('');

  const filteredDocs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return moduleDocs;

    return moduleDocs.filter((doc) => {
      const searchable = [
        doc.title,
        doc.category,
        doc.summary,
        doc.accessNote ?? '',
        ...doc.useWhen,
        ...doc.mainActions,
        ...doc.tips,
        ...doc.keywords,
      ]
        .join(' ')
        .toLowerCase();

      return searchable.includes(normalizedQuery);
    });
  }, [query]);

  const categories = useMemo(() => Array.from(new Set(moduleDocs.map((doc) => doc.category))), []);

  return (
    <Box>
      <PageHeader
        title="Documentation"
        subtitle="Reference simple pour comprendre chaque module et guider les utilisateurs au quotidien."
      />

      <Stack spacing={3}>
        <Alert severity="info" icon={<HelpCircle size={20} />}>
          Cette documentation est accessible a tous les utilisateurs connectes. Les modules presentes peuvent toutefois
          rester limites selon le role et les permissions de chaque compte.
        </Alert>

        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between">
              <Box>
                <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                  <BookOpen size={22} />
                  <Typography variant="h6" fontWeight={700}>
                    Demarrer avec BrethenApp
                  </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  Une progression conseillee pour configurer l&apos;application sans se perdre dans les menus.
                </Typography>
              </Box>
              <TextField
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher un module, une action..."
                size="small"
                sx={{ minWidth: { xs: '100%', md: 320 } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search size={18} />
                    </InputAdornment>
                  ),
                }}
              />
            </Stack>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' },
                gap: 1.5,
              }}
            >
              {gettingStarted.map((step) => (
                <Paper key={step.title} variant="outlined" sx={{ p: 2, borderRadius: 1.5, height: '100%' }}>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    {step.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {step.text}
                  </Typography>
                </Paper>
              ))}
            </Box>
          </Stack>
        </Paper>

        <Stack direction="row" gap={1} flexWrap="wrap">
          {categories.map((category) => {
            const Icon = categoryIcons[category] ?? BookOpen;
            return (
              <Chip
                key={category}
                icon={<Icon size={15} />}
                label={category}
                variant="outlined"
                sx={{ '& .MuiChip-icon': { ml: 1 } }}
              />
            );
          })}
        </Stack>

        <Stack spacing={1.5}>
          <Typography variant="subtitle1" fontWeight={700}>
            Modules documentes ({filteredDocs.length})
          </Typography>

          {filteredDocs.length === 0 ? (
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
              <Typography fontWeight={700}>Aucun resultat</Typography>
              <Typography variant="body2" color="text.secondary">
                Essayez avec un mot plus simple, par exemple &quot;membre&quot;, &quot;agenda&quot;, &quot;role&quot; ou &quot;finance&quot;.
              </Typography>
            </Paper>
          ) : (
            filteredDocs.map((doc, index) => {
              const Icon = doc.icon;

              return (
                <Accordion
                  key={doc.title}
                  defaultExpanded={index < 3 && !query}
                  disableGutters
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '8px !important',
                    boxShadow: 'none',
                    '&:before': { display: 'none' },
                  }}
                >
                  <AccordionSummary expandIcon={<ChevronDown size={18} />}>
                    <Stack direction="row" spacing={1.5} alignItems="center" minWidth={0}>
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: 1.5,
                          display: 'grid',
                          placeItems: 'center',
                          bgcolor: 'primary.light',
                          color: 'primary.contrastText',
                          flexShrink: 0,
                        }}
                      >
                        <Icon size={18} />
                      </Box>
                      <Box minWidth={0}>
                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                          <Typography variant="subtitle1" fontWeight={700}>
                            {doc.title}
                          </Typography>
                          <Chip label={doc.category} size="small" variant="outlined" />
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                          {doc.summary}
                        </Typography>
                      </Box>
                    </Stack>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Stack spacing={2}>
                      {doc.accessNote && (
                        <Alert severity="warning" sx={{ alignItems: 'center' }}>
                          {doc.accessNote}
                        </Alert>
                      )}

                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
                          gap: 2,
                        }}
                      >
                        <DocumentationList title="Quand l'utiliser ?" items={doc.useWhen} />
                        <DocumentationList title="Actions principales" items={doc.mainActions} />
                        <DocumentationList title="Conseils pratiques" items={doc.tips} />
                      </Box>

                      <Divider />
                      <Stack direction="row" gap={1} flexWrap="wrap">
                        {doc.keywords.map((keyword) => (
                          <Chip key={keyword} label={keyword} size="small" />
                        ))}
                      </Stack>
                    </Stack>
                  </AccordionDetails>
                </Accordion>
              );
            })
          )}
        </Stack>
      </Stack>
    </Box>
  );
}

function DocumentationList({ title, items }: { title: string; items: string[] }) {
  return (
    <Box>
      <Typography variant="subtitle2" fontWeight={700} gutterBottom>
        {title}
      </Typography>
      <Stack component="ul" spacing={0.75} sx={{ m: 0, pl: 2.25 }}>
        {items.map((item) => (
          <Typography key={item} component="li" variant="body2" color="text.secondary">
            {item}
          </Typography>
        ))}
      </Stack>
    </Box>
  );
}
