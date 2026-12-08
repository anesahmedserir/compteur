"""Compteur — back-end Flask.

La valeur est gardée en mémoire, dans le processus Python :
chaque conteneur back-end a donc son propre compteur.
"""
import socket
import threading

from flask import Flask, jsonify

app = Flask(__name__)

# Dans un conteneur, le nom d'hôte est l'identifiant court du conteneur.
INSTANCE = socket.gethostname()

_valeur = 0
_verrou = threading.Lock()  # deux clics simultanés ne doivent pas se perdre


def _reponse(valeur):
    return jsonify(valeur=valeur, instance=INSTANCE)


@app.get("/api/compteur")
def lire():
    return _reponse(_valeur)


@app.post("/api/compteur")
def incrementer():
    global _valeur
    with _verrou:
        _valeur += 1
        valeur = _valeur
    return _reponse(valeur)


@app.post("/api/compteur/raz")
def remettre_a_zero():
    global _valeur
    with _verrou:
        _valeur = 0
    return _reponse(0)


@app.get("/api/sante")
def sante():
    return jsonify(statut="ok", instance=INSTANCE)


if __name__ == "__main__":
    # Lancement de développement uniquement ; dans le conteneur, c'est Gunicorn.
    app.run(host="0.0.0.0", port=5000, debug=True)
