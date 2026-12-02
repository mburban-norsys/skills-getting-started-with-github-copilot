# Getting Started with GitHub Copilot

<img src="https://octodex.github.com/images/Professortocat_v2.png" align="right" height="200px" />

Hey mburban-norsys!

Mona here. I'm done preparing your exercise. Hope you enjoy! 💚

Remember, it's self-paced so feel free to take a break! ☕️

[![](https://img.shields.io/badge/Go%20to%20Exercise-%E2%86%92-1f883d?style=for-the-badge&logo=github&labelColor=197935)](https://github.com/mburban-norsys/skills-getting-started-with-github-copilot/issues/1)

## Description technique

L'application Mergington High School permet de consulter des activités
extrascolaires, d'inscrire des participants et de les désinscrire.

### Architecture

- **Backend** : [src/app.py](src/app.py) expose une API Python avec FastAPI et
  sert les fichiers statiques. Uvicorn exécute l'application.
- **Frontend** : [src/static/](src/static/) contient une page HTML, ses styles
  CSS et du JavaScript natif. Le navigateur utilise l'API pour afficher les
  activités et actualiser les listes de participants.
- **Données** : les activités et leurs participants sont stockés dans un
  dictionnaire en mémoire, sans base de données. Les modifications sont
  perdues au redémarrage du serveur.
- **Exercice** : [.github/steps/](.github/steps/) contient les instructions et
  [.github/workflows/](.github/workflows/) les workflows GitHub Actions.

### Exécution

Depuis la racine du dépôt, avec Python installé :

```bash
python -m pip install -r requirements.txt
python -m uvicorn src.app:app --reload
```

Ouvrir <http://localhost:8000/> pour l'application ou
<http://localhost:8000/docs> pour la documentation interactive de l'API.
Le dev container fourni utilise Python 3.13 et installe les dépendances
automatiquement.

### API

| Méthode | Route | Fonction |
| --- | --- | --- |
| GET | `/activities` | Liste les activités et leurs participants. |
| POST | `/activities/{activity_name}/signup?email=...` | Inscrit un participant ; un doublon renvoie une erreur 400. |
| DELETE | `/activities/{activity_name}/signup?email=...` | Désinscrit un participant ; une activité ou un participant introuvable renvoie une erreur 404. |

### Tests

```bash
python -m unittest discover -s tests -p 'test_unregister.py'
node --test tests/test_activity_refresh.js
```

Le second test nécessite Node.js. Les dépendances Python de l'application sont
listées dans [requirements.txt](requirements.txt).

---

&copy; 2025 GitHub &bull; [Code of Conduct](https://www.contributor-covenant.org/version/2/1/code_of_conduct/code_of_conduct.md) &bull; [MIT License](https://gh.io/mit)

