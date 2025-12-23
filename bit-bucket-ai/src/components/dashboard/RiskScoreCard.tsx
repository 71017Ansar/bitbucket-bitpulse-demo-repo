import React from 'react';
import { Box, Card, CardContent, Typography, LinearProgress, Chip, useTheme, Stack } from '@mui/material';
import { Warning as WarningIcon, CheckCircle as CheckCircleIcon, TrendingUp, TrendingDown, Remove } from '@mui/icons-material';

interface RiskScoreCardProps {
  score: number;
  trend: 'up' | 'down' | 'stable';
  trendValue: number;
}

export const RiskScoreCard: React.FC<RiskScoreCardProps> = ({ score, trend, trendValue }) => {
  const theme = useTheme();

  const getColor = (value: number) => {
    if (value < 30) return 'success';
    if (value < 70) return 'warning';
    return 'error';
  };

  const getLabel = (value: number) => {
    if (value < 30) return 'Low Risk';
    if (value < 70) return 'Medium Risk';
    return 'High Risk';
  };

  const color = getColor(score);
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Remove;
  const trendColor = trend === 'up' ? 'error.main' : trend === 'down' ? 'success.main' : 'text.secondary'; // Risk up is bad

  return (
    <Card 
      sx={{ 
        height: '100%', 
        position: 'relative', 
        overflow: 'hidden',
        background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${theme.palette.background.default} 100%)`, 
      }}
    >
       {/* Decorative Gradient Blob */}
       <Box 
        sx={{
            position: 'absolute',
            top: -50,
            right: -50,
            width: 150,
            height: 150,
            borderRadius: '50%',
            background: theme.palette[color].main,
            opacity: 0.15,
            filter: 'blur(40px)',
            zIndex: 0,
        }}
       />

      <CardContent sx={{ position: 'relative', zIndex: 1, p: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
            <Box>
                <Typography variant="h6" color="textSecondary" fontWeight={500} gutterBottom>
                Release Risk
                </Typography>
                <Chip 
                    icon={score > 50 ? <WarningIcon fontSize="small" /> : <CheckCircleIcon fontSize="small" />} 
                    label={getLabel(score)} 
                    color={color} 
                    variant="filled" 
                    size="small"
                    sx={{ fontWeight: 'bold' }}
                />
            </Box>
             <Box sx={{ 
                p: 1, 
                borderRadius: '12px', 
                bgcolor: s => alpha(s.palette[color].main, 0.1), 
                color: `${color}.main` 
            }}>
                <Typography variant="h3" fontWeight={800} sx={{ lineHeight: 1 }}>
                    {score}
                </Typography>
            </Box>
        </Stack>

        <Box sx={{ mt: 4, mb: 1 }}>
           <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="caption" color="textSecondary">Expected Failure Rate</Typography>
                <Typography variant="caption" fontWeight="bold">{score}%</Typography>
           </Box>
          <LinearProgress 
            variant="determinate" 
            value={score} 
            color={color} 
            sx={{ 
                height: 8, 
                borderRadius: 4, 
                bgcolor: theme.palette.grey[800],
                '& .MuiLinearProgress-bar': {
                    borderRadius: 4,
                    backgroundImage: (theme.palette as any).gradients[color] // Safe cast if using custom theme
                }
            }}
          />
        </Box>
        
        <Stack direction="row" alignItems="center" spacing={1} mt={2}>
            <TrendIcon fontSize="small" sx={{ color: trendColor }} />
            <Typography variant="body2" color="textSecondary">
                <Box component="span" sx={{ color: trendColor, fontWeight: 600 }}>
                    {trendValue}%
                </Box>
                {' '}{trend === 'up' ? 'increase' : 'decrease'} vs last release
            </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
};

// Helper for alpha if not imported
function alpha(color: string, opacity: number) {
    // Simple mock or use MUI's alpha
    return color; 
}
