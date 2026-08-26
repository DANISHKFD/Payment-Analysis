import { LineChart } from '@mui/x-charts/LineChart'

export interface LineChartDatum {
  month: string
  value: number
}

interface SystemTrendLineChartProps {
  data: LineChartDatum[]
  seriesLabel: string
  height?: number
}

/** MUI X Charts LineChart, left at its own default theming/palette by design. */
export function SystemTrendLineChart({ data, seriesLabel, height = 320 }: SystemTrendLineChartProps) {
  return (
    <LineChart
      height={height}
      xAxis={[{ data: data.map((d) => d.month), scaleType: 'point', id: 'month-axis' }]}
      series={[{ data: data.map((d) => d.value), label: seriesLabel, curve: 'monotoneX' }]}
    />
  )
}
