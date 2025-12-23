import React from 'react';
import { Card, CardContent, Typography, Box, SvgIcon, SxProps, Theme } from '@mui/material';
import { styled } from '@mui/material/styles';
import { ReactComponent as ArrowUpIcon } from '@mui/icons-material/ArrowUpward';
import { ReactComponent as ArrowDownIcon } from '@mui/icons-material/ArrowDownward';

const StyledCard = styled(Card)(({ theme }) => ({
  height: '100%',
  borderRadius: 12,
  transition: 'transform 0.2s, box-shadow 0.2s',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: theme.shadows[8],
  },
}));

const TrendIndicator = ({ trend, sx }: { trend: 'up' | 'down'; sx?: SxProps<Theme> }) => (
  <Box
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      color: trend === 'up' ? 'success.main' : 'error.main',
      ...sx,
    }}
  >
    {trend === 'up' ? (
      <ArrowUpIcon sx={{ fontSize: 16, mr: 0.5 }} />
    ) : (
      <ArrowDownIcon sx={{ fontSize: 16, mr: 0.5 }} />
    )}
  </Box>
);

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: {
    value: string | number;
    direction: 'up' | 'down';
  };
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
  sx?: SxProps<Theme>;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  icon,
  trend,
  color = 'primary',
  sx = {},
}) => {
  return (
    <StyledCard sx={sx}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Box>
            <Typography variant="body2" color="text.secondary" fontWeight={500} gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" component="div" fontWeight={700}>
              {value}
            </Typography>
            {trend && (
              <Box display="flex" alignItems="center" mt={1}>
                <TrendIndicator trend={trend.direction} />
                <Typography
                  variant="caption"
                  color={trend.direction === 'up' ? 'success.main' : 'error.main'}
                  fontWeight={500}
                >
                  {trend.value} from last month
                </Typography>
              </Box>
            )}
          </Box>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 2,
              backgroundColor: (theme) =>
                theme.palette.mode === 'light'
                  ? theme.palette[color].light + '33'
                  : theme.palette[color].dark + '33',
              color: (theme) => theme.palette[color].main,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </StyledCard>
  );
};

export default StatsCard;
