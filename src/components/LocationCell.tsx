'use client'

import React from 'react'

type Props = {
  cellData: [number, number] | null
}

const LocationCell: React.FC<Props> = ({ cellData }) => {
  if (!cellData) {
    return <span style={{ color: '#999' }}>No location</span>
  }

  const [lng, lat] = cellData

  return (
    <div style={{ fontSize: 12 }}>
      <strong>Lat:</strong> {lat.toFixed(4)}, <strong>Lng:</strong> {lng.toFixed(4)}
    </div>
  )
}

export default LocationCell
