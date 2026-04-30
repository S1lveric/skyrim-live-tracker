// Intento final: Usando solo funciones globales
// Si esto falla, pasaremos a Papyrus nativo

on('update', () => {
    const player = Game.getPlayer();
    if (player) {
        Debug.traceUser("PlayerTracker", "TrackerData: " + player.getPositionX() + ", " + player.getPositionY() + ", " + player.getPositionZ());
    }
});
