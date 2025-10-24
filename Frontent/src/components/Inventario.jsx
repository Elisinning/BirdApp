import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    Grid,
    Card,
    CardContent,
    CircularProgress,
    Alert,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Divider
} from '@mui/material';
import { BsClipboard2Pulse, BsCollection, BsHeart, BsExclamationTriangle } from 'react-icons/bs';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Inventario = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [estadisticas, setEstadisticas] = useState({
        totalAves: 0,
        avesPorEstado: {
            excelente: 0,
            bueno: 0,
            regular: 0,
            malo: 0,
            critico: 0
        },
        avesPorEspecie: {},
        ultimosSeguimientos: []
    });

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/');
            return;
        }
        cargarEstadisticas();
    }, [navigate]);

    const cargarEstadisticas = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setError('No hay token disponible');
            navigate('/');
            return;
        }

        try {
            setLoading(true);
            const response = await axios.get('http://localhost:8080/aves', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                }
            });

            if (response.data && Array.isArray(response.data)) {
                // Procesar los datos para obtener estadísticas
                const aves = response.data;
                const estadisticasTemp = {
                    totalAves: aves.length,
                    avesPorEstado: {
                        excelente: 0,
                        bueno: 0,
                        regular: 0,
                        malo: 0,
                        critico: 0
                    },
                    avesPorEspecie: {},
                    ultimosSeguimientos: []
                };

                // Procesar cada ave
                aves.forEach(ave => {
                    // Contar por especie
                    if (ave.nombreEspecie) {
                        estadisticasTemp.avesPorEspecie[ave.nombreEspecie] = 
                            (estadisticasTemp.avesPorEspecie[ave.nombreEspecie] || 0) + 1;
                    }

                    // Obtener el último seguimiento de cada ave
                    if (ave.seguimientos && ave.seguimientos.length > 0) {
                        const ultimoSeguimiento = ave.seguimientos[0]; // Ya viene ordenado del backend
                        estadisticasTemp.ultimosSeguimientos.push({
                            id: ave.id,
                            nombre: ave.nombre,
                            especie: ave.nombreEspecie,
                            ...ultimoSeguimiento
                        });
                        // Contar por estado
                        estadisticasTemp.avesPorEstado[ultimoSeguimiento.estadoSalud]++;
                    }
                });

                // Ordenar seguimientos por fecha
                estadisticasTemp.ultimosSeguimientos.sort((a, b) => 
                    new Date(b.fechaSeguimiento) - new Date(a.fechaSeguimiento)
                );

                setEstadisticas(estadisticasTemp);
            }
        } catch (error) {
            console.error('Error al cargar estadísticas:', error);
            if (error.response?.status === 401 || error.response?.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('userName');
                navigate('/');
                return;
            }
            setError('Error al cargar las estadísticas. Por favor, intente nuevamente.');
        } finally {
            setLoading(false);
        }
    };

    const getEstadoSaludColor = (estado) => {
        switch (estado) {
            case 'excelente': return 'success';
            case 'bueno': return 'info';
            case 'regular': return 'warning';
            case 'malo': return 'error';
            case 'critico': return 'error';
            default: return 'default';
        }
    };

    const getEstadoSaludIcon = (estado) => {
        switch (estado) {
            case 'excelente': return '🟢';
            case 'bueno': return '🟡';
            case 'regular': return '🟠';
            case 'malo': return '🔴';
            case 'critico': return '⛔';
            default: return '';
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ maxWidth: 1200, mx: 'auto', mt: 4, p: 2 }}>
            <Paper elevation={3} sx={{ p: 4 }}>
                <Typography variant="h5" component="h2" gutterBottom align="center" sx={{ mb: 4 }}>
                    Inventario de Aves
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

                {/* Tarjetas de resumen */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card sx={{ 
                            height: '100%',
                            bgcolor: 'primary.main',
                            color: 'white'
                        }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                    <BsCollection style={{ fontSize: '1.5rem' }} />
                                    <Typography variant="h6">Total de Aves</Typography>
                                </Box>
                                <Typography variant="h4">
                                    {estadisticas.totalAves}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} sm={6} md={3}>
                        <Card sx={{ 
                            height: '100%',
                            bgcolor: 'success.main',
                            color: 'white'
                        }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                    <BsHeart style={{ fontSize: '1.5rem' }} />
                                    <Typography variant="h6">Aves Saludables</Typography>
                                </Box>
                                <Typography variant="h4">
                                    {estadisticas.avesPorEstado.excelente + estadisticas.avesPorEstado.bueno}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} sm={6} md={3}>
                        <Card sx={{ 
                            height: '100%',
                            bgcolor: 'warning.main',
                            color: 'white'
                        }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                    <BsClipboard2Pulse style={{ fontSize: '1.5rem' }} />
                                    <Typography variant="h6">Aves en Observación</Typography>
                                </Box>
                                <Typography variant="h4">
                                    {estadisticas.avesPorEstado.regular}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} sm={6} md={3}>
                        <Card sx={{ 
                            height: '100%',
                            bgcolor: 'error.main',
                            color: 'white'
                        }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                    <BsExclamationTriangle style={{ fontSize: '1.5rem' }} />
                                    <Typography variant="h6">Aves en Riesgo</Typography>
                                </Box>
                                <Typography variant="h4">
                                    {estadisticas.avesPorEstado.malo + estadisticas.avesPorEstado.critico}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>

                <Divider sx={{ my: 4 }} />

                {/* Distribución por Especie */}
                <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
                    Distribución por Especie
                </Typography>
                <Grid container spacing={2} sx={{ mb: 4 }}>
                    {Object.entries(estadisticas.avesPorEspecie).map(([especie, cantidad]) => (
                        <Grid item xs={6} sm={4} md={3} key={especie}>
                            <Card>
                                <CardContent>
                                    <Typography variant="subtitle2" color="text.secondary">
                                        {especie}
                                    </Typography>
                                    <Typography variant="h5">
                                        {cantidad}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>

                <Divider sx={{ my: 4 }} />

                {/* Últimos Seguimientos */}
                <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
                    Últimos Seguimientos Registrados
                </Typography>
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Ave</TableCell>
                                <TableCell>Especie</TableCell>
                                <TableCell>Estado</TableCell>
                                <TableCell>Peso (g)</TableCell>
                                <TableCell>Fecha</TableCell>
                                <TableCell>Registrado por</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {estadisticas.ultimosSeguimientos.slice(0, 5).map((seguimiento) => (
                                <TableRow key={seguimiento.id}>
                                    <TableCell>{seguimiento.nombre}</TableCell>
                                    <TableCell>{seguimiento.especie || 'No especificada'}</TableCell>
                                    <TableCell>
                                        <Chip
                                            icon={<span>{getEstadoSaludIcon(seguimiento.estadoSalud)}</span>}
                                            label={seguimiento.estadoSalud.charAt(0).toUpperCase() + 
                                                   seguimiento.estadoSalud.slice(1)}
                                            color={getEstadoSaludColor(seguimiento.estadoSalud)}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>{seguimiento.peso.toFixed(1)}</TableCell>
                                    <TableCell>
                                        {new Date(seguimiento.fechaSeguimiento).toLocaleDateString('es-ES', {
                                            year: 'numeric',
                                            month: 'short',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </TableCell>
                                    <TableCell>{seguimiento.nombreUsuario}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    );
};

export default Inventario; 