import { BarChart } from '@mui/x-charts/BarChart'

export interface BarChartDatum {
  system: string
  value: number
}

interface VolumeBySystemBarChartProps {
  data: BarChartDatum[]
  seriesLabel: string
  height?: number
}

/** MUI X Charts BarChart, left at its own default theming/palette by design. */
export function VolumeBySystemBarChart({ data, seriesLabel, height = 320 }: VolumeBySystemBarChartProps) {
  return (
    <BarChart
      height={height}
      xAxis={[{ data: data.map((d) => d.system), scaleType: 'band', id: 'system-axis' }]}
      series={[{ data: data.map((d) => d.value), label: seriesLabel }]}
    />
  )
}
