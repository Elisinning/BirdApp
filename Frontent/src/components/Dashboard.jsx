import React, { useState } from 'react';
import { Box, Tab, Tabs, Paper } from '@mui/material';
import ListadoAves from './ListadoAves';
import Inventario from './Inventario';
import { BsListUl, BsClipboardData } from 'react-icons/bs';

const Dashboard = () => {
    const [value, setValue] = useState(0);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    return (
        <Box sx={{ width: '100%' }}>
            <Paper sx={{ mb: 2 }}>
                <Tabs
                    value={value}
                    onChange={handleChange}
                    variant="fullWidth"
                    textColor="primary"
                    indicatorColor="primary"
                    aria-label="dashboard tabs"
                >
                    <Tab 
                        icon={<BsListUl />} 
                        label="Listado de Aves" 
                        iconPosition="start"
                    />
                    <Tab 
                        icon={<BsClipboardData />} 
                        label="Inventario" 
                        iconPosition="start"
                    />
                </Tabs>
            </Paper>

            {value === 0 && <ListadoAves />}
            {value === 1 && <Inventario />}
        </Box>
    );
};

export default Dashboard; 