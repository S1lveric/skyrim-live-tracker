Scriptname LiveTrackerScript extends ReferenceAlias

Event OnUpdate()
    Actor player = GetActorReference()
    if player
        float x = player.GetPositionX()
        float y = player.GetPositionY()
        float z = player.GetPositionZ()
        Debug.TraceUser("PlayerTracker", "TrackerData: " + x + ", " + y + ", " + z)
    endif
    RegisterForSingleUpdate(0.5) ; Actualizar cada medio segundo
EndEvent

Event OnPlayerLoadGame()
    RegisterForSingleUpdate(0.5)
EndEvent
