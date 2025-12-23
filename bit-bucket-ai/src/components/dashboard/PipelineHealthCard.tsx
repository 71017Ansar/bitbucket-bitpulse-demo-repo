import React from 'react';
import { Card, CardContent, Typography, Box, Stack, useTheme } from '@mui/material';
import { Timeline as TimelineIcon } from '@mui/icons-material';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

interface PipelineHealthCardProps {
  status: 'healthy' | 'warning' | 'risk';
  score: number;
  trend: number[];
  failedTestCount: number;
}

export const PipelineHealthCard: React.FC<PipelineHealthCardProps> = ({ score, trend, failedTestCount }) => {
  const theme = useTheme();
  
  // User Requirements: Green: 70-100, Yellow: 30-69, Red: 0-29
  // Note: 'status' prop is already derived from score in service, but we use score for precise bar coloring if needed.
  // We can rely on the passed status too if mapped correctly.
  
  const getColor = () => {
    if (score >= 70) return theme.palette.success.main;
    if (score >= 30) return theme.palette.warning.main;
    return theme.palette.error.main;
  };

  const chartColor = getColor();
  const isHealthy = score >= 70;
  const message = isHealthy ? "Pipeline is Healthy" : "Requires Attention";

  // Chart data
  const chartData = trend.map((val, index) => ({ uv: val, index }));

  return (
    <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
      <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
        
        {/* Header */}
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
             <Box>
                <Typography variant="h6" color="textSecondary" fontWeight={500} gutterBottom>
                Pipeline Health
                </Typography>
                <Typography variant="h3" fontWeight={800} sx={{ color: chartColor }}>
                    {score}%
                </Typography>
                <Typography variant="subtitle2" sx={{ color: chartColor, fontWeight: 700, mt: 0.5 }}>
                    {message}
                </Typography>
            </Box>
            <Box sx={{ 
                p: 1.5, 
                borderRadius: '50%', 
                bgcolor: `${chartColor}22`, 
                color: chartColor,
                boxShadow: `0 0 20px ${chartColor}44`
            }}>
                <TimelineIcon fontSize="medium" />
            </Box>
        </Stack>
        
        {/* Health Bar */}
        <Box sx={{ mt: 3, mb: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="caption" color="textSecondary">Score</Typography>
                <Typography variant="caption" fontWeight="bold">{score}/100</Typography>
            </Box>
            <Box sx={{ height: 8, bgcolor: theme.palette.grey[200], borderRadius: 4, overflow: 'hidden' }}>
                <Box sx={{ 
                    width: `${score}%`, 
                    height: '100%', 
                    bgcolor: chartColor,
                    transition: 'width 1s ease-in-out'
                }} />
            </Box>
        </Box>

        {/* Failed Tests Link */}
        <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
             <Typography variant="body2" color="textSecondary">
                 Active Failures:
             </Typography>
             <Box 
                sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    cursor: 'pointer',
                    color: failedTestCount > 0 ? theme.palette.error.main : theme.palette.text.secondary,
                    '&:hover': { textDecoration: 'underline' }
                }}
                onClick={() => document.getElementById('test-failures-table')?.scrollIntoView({ behavior: 'smooth' })}
             >
                 <Typography fontWeight={700} sx={{ mr: 0.5 }}>{failedTestCount}</Typography> 
                 <Typography variant="body2">tests failed</Typography>
             </Box>
        </Box>

        {/* Mini Trend Chart (Background/Bottom) */}
        <Box sx={{ height: 60, mt: 2 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
                <defs>
                    <linearGradient id={`colorHealthCard`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={chartColor} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
                    </linearGradient>
                </defs>
              <Area 
                type="monotone" 
                dataKey="uv" 
                stroke={chartColor} 
                strokeWidth={2} 
                fill={`url(#colorHealthCard)`}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Box>

      </CardContent>
    </Card>
  );
};
