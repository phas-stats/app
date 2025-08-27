"use client";

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { ApexOptions } from 'apexcharts';

// Dynamically import Chart with no SSR
const Chart = dynamic(() => import('react-apexcharts'), {
  ssr: false,
  loading: () => (
    <div className="h-80 bg-gray-700 animate-pulse rounded"></div>
  )
});

interface BarChartProps {
  title: string;
  data: { [key: string]: any }[];
  dataKey: string;
  xAxisKey: string;
  seriesName: string;
  gradientFrom: string;
  gradientTo: string;
}

const BarChart: React.FC<BarChartProps> = ({ 
  title, 
  data, 
  dataKey, 
  xAxisKey, 
  seriesName, 
  gradientFrom, 
  gradientTo 
}) => {
  const [isMounted, setIsMounted] = useState(false);

  // Wait until component is mounted on client to avoid hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const options: ApexOptions = {
    chart: {
      type: 'bar',
      height: 320,
      background: 'transparent',
      toolbar: {
        show: false,
      },
    },
    theme: {
      mode: 'dark',
    },
    xaxis: {
      categories: data.map((d) => d[xAxisKey]),
      labels: {
        rotate: -45,
        rotateAlways: true,
        style: {
          colors: '#9ca3af',
        },
      },
    },
    yaxis: {
      title: {
        text: seriesName,
        style: {
          color: '#9ca3af',
        },
      },
      labels: {
        style: {
          colors: '#9ca3af',
        },
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '55%',
        borderRadius: 4,
        dataLabels: {
          position: 'top',
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        if (typeof val === 'number') {
          return val.toFixed(0);
        }
        return val;
      },
      style: {
        colors: ['#fff'],
      },
      offsetY: -20,
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'vertical',
        shadeIntensity: 0.5,
        gradientToColors: [gradientTo],
        inverseColors: true,
        opacityFrom: 1,
        opacityTo: 1,
        stops: [0, 100],
      },
    },
    colors: [gradientFrom],
    tooltip: {
      enabled: true,
      y: {
        formatter: (val) => val.toString(),
      },
    },
    responsive: [
      {
        breakpoint: 600,
        options: {
          chart: {
            height: 500,
          },
          plotOptions: {
            bar: {
              horizontal: true,
            },
          },
          xaxis: {
            labels: {
              rotate: 0,
            },
          },
          yaxis: {
            title: {
              text: undefined,
            },
          },
          dataLabels: {
            enabled: false,
          },
        },
      },
    ],
  };

  const series = [
    {
      name: seriesName,
      data: data.map((d) => d[dataKey]),
    },
  ];

  // Don't render chart until mounted on client
  if (!isMounted) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">{title}</h2>
        <div className="h-80 bg-gray-700 animate-pulse rounded"></div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      <Chart options={options} series={series} type="bar" height={320} />
    </div>
  );
};

export default BarChart;