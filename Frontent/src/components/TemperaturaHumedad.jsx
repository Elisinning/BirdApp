import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, CircularProgress, Alert } from '@mui/material';
import { BsThermometerHalf, BsDropletHalf } from 'react-icons/bs';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const TemperaturaHumedad = () => {
    const [datos, setDatos] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const obtenerDatos = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setError('No hay token de autenticación');
            navigate('/');
            return;
        }

        try {
            console.log('Obteniendo datos de temperatura y humedad...');
            const response = await axios.get('http://localhost:8080/api/mediciones/ultima', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            });
            console.log('Respuesta del servidor:', response.data);
            
            if (!response.data) {
                console.log('No hay datos disponibles');
                setError('No hay datos de temperatura y humedad disponibles');
                return;
            }

            setDatos(response.data);
            setError('');
        } catch (error) {
            console.error('Error completo:', error);
            console.error('Respuesta del servidor:', error.response?.data);
            if (error.response?.status === 401 || error.response?.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('userName');
                navigate('/');
                return;
            }
            setError('Error al obtener los datos de temperatura y humedad');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        obtenerDatos();
        const interval = setInterval(obtenerDatos, 5000);
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Alert severity="error" sx={{ mb: 2 }}>
                {error}
            </Alert>
        );
    }

    // Verificar si los datos son válidos antes de renderizar
    if (!datos || typeof datos.temperatura !== 'number' || typeof datos.humedad !== 'number') {
        return (
            <Alert severity="warning" sx={{ mb: 2 }}>
                No hay datos de temperatura y humedad disponibles
            </Alert>
        );
    }

    return (
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Card sx={{ 
                minWidth: 200,
                bgcolor: 'primary.main',
                color: 'white',
                flex: 1
            }}>
                <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <BsThermometerHalf style={{ fontSize: '1.5rem' }} />
                        <Typography variant="h6">Temperatura</Typography>
                    </Box>
                    <Typography variant="h4">
                        {datos.temperatura.toFixed(1)}°C
                    </Typography>
                    <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>
                        Última actualización: {datos.fechaHora ? new Date(datos.fechaHora).toLocaleTimeString() : 'N/A'}
                    </Typography>
                </CardContent>
            </Card>

            <Card sx={{ 
                minWidth: 200,
                bgcolor: 'info.main',
                color: 'white',
                flex: 1
            }}>
                <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <BsDropletHalf style={{ fontSize: '1.5rem' }} />
                        <Typography variant="h6">Humedad</Typography>
                    </Box>
                    <Typography variant="h4">
                        {datos.humedad.toFixed(1)}%
                    </Typography>
                    <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>
                        Última actualización: {datos.fechaHora ? new Date(datos.fechaHora).toLocaleTimeString() : 'N/A'}
                    </Typography>
                </CardContent>
            </Card>
        </Box>
    );
};

export default TemperaturaHumedad; 