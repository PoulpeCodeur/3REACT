# Gestion des erreurs - Documentation

## Composant ErrorMessage

Un composant centralisé pour afficher toutes les erreurs de l'application de manière cohérente.

### Localisation
- **Composant** : `src/components/ErrorMessage.tsx`
- **Styles** : `src/styles/ErrorMessage.css`

### Variantes

#### 1. **Inline** (par défaut)
Pour les erreurs dans un flux de contenu (formulaires, listes, etc.)
```tsx
<ErrorMessage message="Erreur lors de la recherche" />
<ErrorMessage message="Erreur" onRetry={refetch} />
```

#### 2. **Card**
Pour les erreurs de page entière (404, erreur de chargement critique)
```tsx
<ErrorMessage 
  message="Livre introuvable" 
  onRetry={fetchData}
  variant="card" 
/>
```

### Props
- `message` (string, requis) : Le message d'erreur à afficher
- `onRetry` (fonction, optionnel) : Fonction appelée pour réessayer l'action
- `variant` ('inline' | 'card', optionnel) : Type d'affichage, défaut 'inline'

## Couverture des erreurs

### ✅ Pages avec gestion complète

#### HomePage (`src/pages/HomePage.tsx`)
- ❌ Échec du chargement des livres populaires
- ❌ Échec du chargement des changements récents
- ❌ Échec de récupération des détails (work/author)
- 🔄 Bouton "Réessayer" disponible
- **Type** : Card

#### SearchPage (`src/pages/SearchPage.tsx`)
- ❌ Échec de la recherche
- ❌ Erreur réseau
- **Type** : Inline

#### AdvancedSearchPage (`src/pages/AdvancedSearchPage.tsx`)
- ❌ Échec de la recherche avancée
- ❌ Paramètres invalides
- **Type** : Inline

#### BookPage (`src/pages/BookPage.tsx`)
- ❌ ID de livre invalide
- ❌ Livre introuvable (404)
- ❌ Erreur de chargement des auteurs
- ❌ Erreur Wikipedia (affichée séparément)
- 🔄 Bouton "Réessayer" disponible
- **Type** : Card

### 🔧 Services

#### openlibrary.ts
- Propage les erreurs axios correctement
- Pas de gestion d'erreur dans le service (pattern correct)
- Les erreurs sont gérées dans les composants appelants

#### wikipedia.ts
- Erreurs loggées dans la console
- Retourne null en cas d'erreur (géré par le composant)

### 📋 Cas d'erreur couverts

1. **Erreurs réseau** : Pas de connexion, timeout
2. **Erreurs 404** : Ressource introuvable
3. **Erreurs 500** : Erreur serveur
4. **Erreurs de validation** : ID invalide, paramètres manquants
5. **Erreurs de parsing** : Données mal formées
6. **Erreurs d'API externe** : Wikipedia indisponible

### 🔍 Points d'attention

1. **Erreurs silencieuses** : Les erreurs de récupération d'auteur dans HomePage sont loggées mais n'empêchent pas l'affichage
2. **Erreurs Wikipedia** : Affichées dans une zone dédiée, ne bloquent pas l'affichage du livre
3. **Retry logic** : Disponible sur les erreurs de chargement principales, pas sur les erreurs de validation

### 💡 Bonnes pratiques

1. ✅ Toujours afficher un message d'erreur compréhensible par l'utilisateur
2. ✅ Logger les erreurs techniques dans la console
3. ✅ Proposer une action de récupération quand c'est possible (retry)
4. ✅ Ne pas bloquer l'application entière pour des erreurs partielles
5. ✅ Utiliser le composant ErrorMessage pour la cohérence visuelle
