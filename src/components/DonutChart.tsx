"use client";

import React from 'react';
import dynamic from 'next/dynamic';
import { ApexOptions } from "apexcharts";

// Dynamically import Chart with no SSR
const Chart = dynamic(() => import('react-apexcharts'), {
  ssr: false,
  loading: () => (
    <div className="h-80 bg-gray-700 animate-pulse rounded"></div>
  )
});

interface DonutChartProps {
  title: string;
  data: { name: string; value: number }[];
  totalLabel: string;
  totalValue: string | number;
}

const COLORS = [
  '#1abc9c', '#2ecc71', '#3498db', '#9b59b6', '#34495e',
  '#f1c40f', '#e67e22', '#e74c3c', '#ecf0f1', '#95a5a6',
  '#d35400', '#c0392b', '#7f8c8d'
];

const DonutChart: React.FC<DonutChartProps> = ({ title, data, totalLabel, totalValue }) => {
  const [selectedDataPoint, setSelectedDataPoint] = React.useState<{ name: string; value: number } | null>(null);

  const options: ApexOptions = {
    chart: {
      type: 'donut',
      height: 360,
      background: 'transparent',
      events: {
        dataPointSelection: (event, chartContext, config) => {
          if (window.innerWidth < 768) {
            const { dataPointIndex } = config;
            if (dataPointIndex >= 0 && data[dataPointIndex]) {
              setSelectedDataPoint(data[dataPointIndex]);
            } else {
              setSelectedDataPoint(null);
            }
          }
        },
      },
    },
    theme: {
      mode: 'dark',
    },
    labels: data.map(item => item.name),
    series: data.map(item => item.value),
    colors: COLORS,
    legend: {
      show: false,
    },
    dataLabels: {
      enabled: true,
      formatter: (val) => `${parseFloat(val as string).toFixed(1)}%`,
    },
    plotOptions: {
      pie: {
        donut: {
          labels: {
            show: true,
            total: {
              show: true,
              label: totalLabel,
              formatter: () => totalValue.toString(),
            },
            value: {
              show: true,
              formatter: (val) => val,
            },
          },
        },
      },
    },
    // REMOVED THE RESPONSIVE BLOCK THAT WAS HIDING THE LABELS
    tooltip: {
      enabled: true,
      y: {
        formatter: (val) => val.toString(),
      },
    },
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      <Chart options={options} series={options.series as number[]} type="donut" height={360} />
    </div>
  );
};

export default DonutChart;