declare module 'react-simple-maps' {
  import { ComponentType } from 'react'

  export interface ComposableMapProps {
    projection?: string
    projectionConfig?: {
      scale?: number
      center?: [number, number]
      rotate?: [number, number, number]
    }
    width?: number
    height?: number
    className?: string
    children?: React.ReactNode
  }

  export interface GeoFeature {
    rsmKey: string
    properties: {
      name: string
      [key: string]: unknown
    }
    geometry: unknown
    [key: string]: unknown
  }

  export interface GeographiesProps {
    geography: string
    children: (data: { geographies: GeoFeature[] }) => React.ReactNode
  }

  export interface GeographyProps {
    geography: GeoFeature
    fill?: string
    stroke?: string
    strokeWidth?: number
    style?: {
      default?: React.CSSProperties
      hover?: React.CSSProperties
      pressed?: React.CSSProperties
    }
    onMouseEnter?: () => void
    onMouseLeave?: () => void
  }

  export const ComposableMap: ComponentType<ComposableMapProps>
  export const Geographies: ComponentType<GeographiesProps>
  export const Geography: ComponentType<GeographyProps>
}
