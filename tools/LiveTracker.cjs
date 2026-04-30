// Versión para formato .cjs (CommonJS)
const { on, Game, Debug } = require('@skyrim-platform/papyrus');

on('update', () => {
    const player = Game.getPlayer();
    if (player) {
        const x = player.getPositionX();
        const y = player.getPositionY();
        const z = player.getPositionZ();
        Debug.traceUser("PlayerTracker", "TrackerData: " + x + ", " + y + ", " + z);
    }
});
