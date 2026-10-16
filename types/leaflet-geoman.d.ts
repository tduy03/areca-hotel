// types/leaflet-geoman.d.ts
declare module '@geoman-io/leaflet-geoman-free' {
  import * as L from 'leaflet'

  namespace L {
    interface Map {
      pm: PM.PMMap
    }

    interface Layer {
      pm: PM.PMLayer
    }

    interface Polygon {
      pm: PM.PMLayer
    }

    interface Polyline {
      pm: PM.PMLayer
    }

    interface Circle {
      pm: PM.PMLayer
    }

    interface Rectangle {
      pm: PM.PMLayer
    }

    interface Marker {
      pm: PM.PMLayer
    }
  }

  namespace PM {
    interface PMMap {
      addControls(options?: PM.ControlsOptions): void
      removeControls(): void
      toggleControls(): void
      enableDraw(shape: string, options?: PM.DrawOptions): void
      disableDraw(shape?: string): void
      setPathOptions(options: L.PathOptions): void
      setGlobalOptions(options: PM.GlobalOptions): void
      setLang(lang: string, translations: any): void
      disableGlobalEditMode(): void
      disableGlobalDragMode(): void
      disableGlobalRemovalMode(): void
      enableGlobalEditMode(options?: PM.EditOptions): void
      enableGlobalDragMode(options?: PM.DragOptions): void
      enableGlobalRemovalMode(options?: PM.RemoveOptions): void
      globalEditEnabled(): boolean
      globalDragEnabled(): boolean
      globalRemovalEnabled(): boolean
      getGeomanLayers(includeLayersWithoutPM?: boolean): L.Layer[]
      getGeomanDrawLayers(): L.Layer[]
      Tools: any
    }

    interface PMLayer {
      enable(options?: PM.EditOptions): void
      disable(shape?: string): void
      enabled(): boolean
      remove(): void
      setOptions(options: any): void
      getShape(): string
      enableLayerRemoval(): void
      disableLayerRemoval(): void
      layerRemovalEnabled(): boolean
      enableDrag(options?: PM.DragOptions): void
      disableDrag(): void
      dragEnabled(): boolean
      hasSelfIntersection(): boolean
      getSelfIntersection(): L.LatLng[] | null
    }

    interface ControlsOptions {
      position?: string
      drawMarker?: boolean
      drawCircleMarker?: boolean
      drawPolygon?: boolean
      drawPolyline?: boolean
      drawRectangle?: boolean
      drawCircle?: boolean
      drawText?: boolean
      editMode?: boolean
      dragMode?: boolean
      cutPolygon?: boolean
      removalMode?: boolean
      rotateMode?: boolean
      oneBlock?: boolean
      drawControls?: boolean
      editControls?: boolean
      customControls?: any[]
    }

    interface DrawOptions {
      snappable?: boolean
      snapDistance?: number
      snapMiddle?: boolean
      tooltips?: boolean
      finishOn?: 'click' | 'dblclick' | 'contextmenu' // Dùng finishOn thay vì finishOnDoubleClick
      finishOnDoubleClick?: boolean // Giữ lại cho backward compatibility
      allowSelfIntersection?: boolean
      templineStyle?: L.PathOptions
      hintlineStyle?: L.PathOptions
      pathOptions?: L.PathOptions
      markerStyle?: L.MarkerOptions
      cursorMarker?: boolean
      hideMiddleMarkers?: boolean
      minRadiusCircle?: number
      maxRadiusCircle?: number
      continueDrawing?: boolean
      smoothFactor?: number
      showMeasurements?: boolean
    }

    interface GlobalOptions {
      pmIgnore?: boolean
      allowSelfIntersection?: boolean
      snappable?: boolean
      snapDistance?: number
      snapMiddle?: boolean
      tooltips?: boolean
    }

    interface EditOptions {
      snappable?: boolean
      snapDistance?: number
      allowSelfIntersection?: boolean
      preventMarkerRemoval?: boolean
      removeLayerBelowMinVertexCount?: boolean
      limitMarkersToCount?: number
      minMarkerCount?: number
      maxMarkerCount?: number
    }

    interface DragOptions {
      snappable?: boolean
      snapDistance?: number
    }

    interface RemoveOptions {
      removeIfEmpty?: boolean
    }
  }

  export default L
}
