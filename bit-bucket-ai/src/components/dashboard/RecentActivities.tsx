import React from 'react';
import { Box, Typography, List, ListItem, ListItemAvatar, Avatar, ListItemText, Divider, Chip } from '@mui/material';
import { styled } from '@mui/material/styles';
import { 
  Person as PersonIcon, 
  ShoppingCart as OrderIcon, 
  Payment as PaymentIcon, 
  LocalShipping as ShippingIcon,
  CheckCircle as CompleteIcon
} from '@mui/icons-material';

const StyledList = styled(List)(({ theme }) => ({
  '& .MuiListItem-root': {
    padding: theme.spacing(1.5, 0),
    '&:first-of-type': {
      paddingTop: 0,
    },
    '&:last-child': {
      paddingBottom: 0,
    },
  },
  '& .MuiDivider-root': {
    margin: theme.spacing(1, 0),
  },
}));

const activityData = [
  {
    id: 1,
    user: 'John Doe',
    action: 'placed a new order',
    time: '5 min ago',
    icon: <OrderIcon color="primary" />,
    status: 'pending',
  },
  {
    id: 2,
    user: 'Sarah Smith',
    action: 'completed payment',
    time: '1 hour ago',
    icon: <PaymentIcon color="success" />,
    status: 'completed',
  },
  {
    id: 3,
    user: 'Mike Johnson',
    action: 'order shipped',
    time: '2 hours ago',
    icon: <ShippingIcon color="info" />,
    status: 'shipped',
  },
  {
    id: 4,
    user: 'Emma Wilson',
    action: 'order completed',
    time: '1 day ago',
    icon: <CompleteIcon color="success" />,
    status: 'completed',
  },
];

const getStatusChip = (status: string) => {
  const statusMap: Record<string, { label: string; color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' }> = {
    pending: { label: 'Pending', color: 'warning' },
    completed: { label: 'Completed', color: 'success' },
    shipped: { label: 'Shipped', color: 'info' },
  };

  const { label, color } = statusMap[status] || { label: status, color: 'default' };
  
  return (
    <Chip 
      label={label} 
      color={color} 
      size="small" 
      sx={{ 
        ml: 'auto',
        fontSize: '0.7rem',
        height: 20,
        '& .MuiChip-label': {
          px: 1,
        },
      }} 
    />
  );
};

export const RecentActivities: React.FC = () => {
  return (
    <Box sx={{ 
      bgcolor: 'background.paper',
      borderRadius: 2,
      p: 3,
      boxShadow: 1,
      height: '100%',
    }}>
      <Typography variant="h6" fontWeight={600} mb={2}>
        Recent Activities
      </Typography>
      <StyledList>
        {activityData.map((activity, index) => (
          <React.Fragment key={activity.id}>
            {index > 0 && <Divider variant="middle" component="li" />}
            <ListItem disableGutters>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'action.hover' }}>
                  {activity.icon}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Box display="flex" alignItems="center">
                    <Typography component="span" variant="subtitle2" fontWeight={500}>
                      {activity.user}{' '}
                    </Typography>
                    <Typography component="span" variant="body2" color="text.secondary">
                      {activity.action}
                    </Typography>
                  </Box>
                }
                secondary={
                  <Typography variant="caption" color="text.secondary">
                    {activity.time}
                  </Typography>
                }
              />
              {getStatusChip(activity.status)}
            </ListItem>
          </React.Fragment>
        ))}
      </StyledList>
    </Box>
  );
};

export default RecentActivities;
