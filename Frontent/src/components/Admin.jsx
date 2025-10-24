import React, { useState, useEffect } from 'react';
import { 
    Box, 
    Card, 
    CardContent, 
    Typography, 
    Table, 
    TableBody, 
    TableCell, 
    TableContainer, 
    TableHead, 
    TableRow, 
    Paper, 
    Button, 
    Select, 
    MenuItem, 
    FormControl, 
    InputLabel,
    Alert,
    CircularProgress,
    Chip
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BsDownload } from 'react-icons/bs';
import jsPDF from 'jspdf';

const Admin = () => {
    const [lastUsers, setLastUsers] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [selectedRole, setSelectedRole] = useState({});
    const [downloadingReport, setDownloadingReport] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userRole = localStorage.getItem('userRole');
        
        if (!token) {
            navigate('/');
            return;
        }
        
        if (userRole !== 'ADMIN') {
            navigate('/dashboard');
            return;
        }
        
        loadData();
    }, [navigate]);

    const loadData = async () => {
        const token = localStorage.getItem('token');
        
        try {
            setLoading(true);
            
            // Cargar últimos usuarios
            const lastUsersResponse = await axios.get('http://localhost:8080/admin/users/last', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            setLastUsers(lastUsersResponse.data);
            
            // Cargar todos los usuarios
            const allUsersResponse = await axios.get('http://localhost:8080/admin/users', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            setAllUsers(allUsersResponse.data);
            
        } catch (error) {
            console.error('Error al cargar datos:', error);
            if (error.response?.status === 401 || error.response?.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('userName');
                localStorage.removeItem('userRole');
                navigate('/');
                return;
            }
            setError('Error al cargar los datos de usuarios');
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (username, newRole) => {
        const token = localStorage.getItem('token');
        
        try {
            const response = await axios.put('http://localhost:8080/admin/users/role', {
                username: username,
                role: newRole
            }, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            setSuccess('Rol actualizado exitosamente');
            setSelectedRole({});
            
            // Recargar datos
            setTimeout(() => {
                loadData();
                setSuccess('');
            }, 2000);
            
        } catch (error) {
            console.error('Error al actualizar rol:', error);
            setError('Error al actualizar el rol del usuario');
        }
    };

    const getRoleColor = (role) => {
        return role === 'ADMIN' ? 'error' : 'primary';
    };

    const downloadReport = async () => {
        const token = localStorage.getItem('token');
        
        try {
            setDownloadingReport(true);
            
            const response = await axios.get('http://localhost:8080/admin/report', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            const reportData = response.data;
            
            // Crear PDF
            const doc = new jsPDF();
            let yPosition = 20;
            const pageHeight = doc.internal.pageSize.height;
            const pageWidth = doc.internal.pageSize.width;
            const margin = 20;
            const lineHeight = 7;
            
            // Función para agregar nueva página si es necesario
            const checkPageBreak = (requiredSpace) => {
                if (yPosition + requiredSpace > pageHeight - margin) {
                    doc.addPage();
                    yPosition = 20;
                }
            };
            
            // Función para dibujar línea separadora
            const drawLine = () => {
                doc.setDrawColor(220, 220, 220);
                doc.line(margin, yPosition, pageWidth - margin, yPosition);
                yPosition += 5;
            };
            
            // Encabezado del documento con fondo
            doc.setFillColor(70, 130, 180);
            doc.rect(0, 0, pageWidth, 35, 'F');
            
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(20);
            doc.setFont('helvetica', 'bold');
            doc.text('INFORME DEL SISTEMA DE AVES', pageWidth / 2, 18, { align: 'center' });
            
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.text(`Fecha de Generación: ${new Date(reportData.generatedAt).toLocaleString('es-ES')}`, pageWidth / 2, 28, { align: 'center' });
            
            yPosition = 45;
            doc.setTextColor(0, 0, 0);
            
            // 1. Total de aves con caja
            checkPageBreak(30);
            doc.setFillColor(245, 245, 245);
            doc.roundedRect(margin, yPosition - 5, pageWidth - 2 * margin, 25, 3, 3, 'F');
            
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(70, 130, 180);
            doc.text('1. TOTAL DE AVES', margin + 5, yPosition);
            yPosition += 8;
            
            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(0, 0, 0);
            doc.text(`Total de aves registradas: ${reportData.totalBirds}`, margin + 5, yPosition);
            yPosition += 15;
            
            // 2. Lecturas ambientales
            checkPageBreak(60);
            drawLine();
            doc.setFillColor(245, 245, 245);
            doc.roundedRect(margin, yPosition - 5, pageWidth - 2 * margin, 35, 3, 3, 'F');
            
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(70, 130, 180);
            doc.text('2. LECTURAS AMBIENTALES MÁS RECIENTES', margin + 5, yPosition);
            yPosition += 8;
            
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(0, 0, 0);
            if (reportData.recentReadings && reportData.recentReadings.length > 0) {
                reportData.recentReadings.forEach((reading, index) => {
                    checkPageBreak(20);
                    doc.setFont('helvetica', 'bold');
                    doc.text(`Lectura ${index + 1}:`, margin + 5, yPosition);
                    yPosition += lineHeight;
                    doc.setFont('helvetica', 'normal');
                    doc.text(`  Temperatura: ${reading.temperatura}°C`, margin + 5, yPosition);
                    yPosition += lineHeight;
                    doc.text(`  Humedad: ${reading.humedad}%`, margin + 5, yPosition);
                    yPosition += lineHeight;
                    doc.text(`  Fecha/Hora: ${new Date(reading.fechaHora).toLocaleString('es-ES')}`, margin + 5, yPosition);
                    yPosition += 8;
                });
            } else {
                doc.text('No hay lecturas ambientales disponibles.', margin + 5, yPosition);
                yPosition += 8;
            }
            
            // 3. Últimos usuarios registrados
            checkPageBreak(60);
            drawLine();
            doc.setFillColor(245, 245, 245);
            doc.roundedRect(margin, yPosition - 5, pageWidth - 2 * margin, 35, 3, 3, 'F');
            
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(70, 130, 180);
            doc.text('3. ÚLTIMOS USUARIOS REGISTRADOS', margin + 5, yPosition);
            yPosition += 8;
            
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(0, 0, 0);
            if (reportData.lastUsers && reportData.lastUsers.length > 0) {
                reportData.lastUsers.forEach((user, index) => {
                    checkPageBreak(25);
                    doc.setFont('helvetica', 'bold');
                    doc.text(`Usuario ${index + 1}:`, margin + 5, yPosition);
                    yPosition += lineHeight;
                    doc.setFont('helvetica', 'normal');
                    doc.text(`  Usuario: ${user.username}`, margin + 5, yPosition);
                    yPosition += lineHeight;
                    doc.text(`  Nombre: ${user.name}`, margin + 5, yPosition);
                    yPosition += lineHeight;
                    doc.text(`  Email: ${user.email}`, margin + 5, yPosition);
                    yPosition += lineHeight;
                    doc.text(`  Rol: ${user.role}`, margin + 5, yPosition);
                    yPosition += 8;
                });
            } else {
                doc.text('No hay usuarios registrados.', margin + 5, yPosition);
                yPosition += 8;
            }
            
            // 4. Observaciones y alertas
            checkPageBreak(60);
            drawLine();
            doc.setFillColor(245, 245, 245);
            doc.roundedRect(margin, yPosition - 5, pageWidth - 2 * margin, 35, 3, 3, 'F');
            
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(70, 130, 180);
            doc.text('4. OBSERVACIONES Y ALERTAS', margin + 5, yPosition);
            yPosition += 8;
            
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(0, 0, 0);
            if (reportData.alerts && reportData.alerts.length > 0) {
                reportData.alerts.forEach((alert, index) => {
                    checkPageBreak(35);
                    doc.setFont('helvetica', 'bold');
                    doc.text(`Alerta ${index + 1}:`, margin + 5, yPosition);
                    yPosition += lineHeight;
                    doc.setFont('helvetica', 'normal');
                    doc.text(`  Ave: ${alert.aveNombre}`, margin + 5, yPosition);
                    yPosition += lineHeight;
                    doc.text(`  Especie: ${alert.especie}`, margin + 5, yPosition);
                    yPosition += lineHeight;
                    doc.setFont('helvetica', 'bold');
                    doc.text(`  Estado de Salud: ${alert.estadoSalud.toUpperCase()}`, margin + 5, yPosition);
                    yPosition += lineHeight;
                    doc.setFont('helvetica', 'normal');
                    doc.text(`  Peso: ${alert.peso} kg`, margin + 5, yPosition);
                    yPosition += lineHeight;
                    doc.text(`  Fecha: ${new Date(alert.fechaSeguimiento).toLocaleString('es-ES')}`, margin + 5, yPosition);
                    yPosition += lineHeight;
                    doc.text(`  Comentarios: ${alert.comentarios || 'Sin comentarios'}`, margin + 5, yPosition);
                    yPosition += lineHeight;
                    doc.text(`  Registrado por: ${alert.usuario}`, margin + 5, yPosition);
                    yPosition += 8;
                });
            } else {
                doc.text('No hay alertas registradas.', margin + 5, yPosition);
                yPosition += 8;
            }
            
            // Pie de página
            checkPageBreak(20);
            doc.setDrawColor(200, 200, 200);
            doc.line(margin, pageHeight - 20, pageWidth - margin, pageHeight - 20);
            doc.setFontSize(8);
            doc.setFont('helvetica', 'italic');
            doc.setTextColor(150, 150, 150);
            doc.text('Sistema de Gestión de Aves - Informe generado automáticamente', pageWidth / 2, pageHeight - 10, { align: 'center' });
            
            // Guardar PDF
            doc.save(`informe_aves_${new Date().toISOString().split('T')[0]}.pdf`);
            
            setSuccess('Informe descargado exitosamente');
            setTimeout(() => setSuccess(''), 3000);
            
        } catch (error) {
            console.error('Error al descargar informe:', error);
            if (error.response?.status === 401 || error.response?.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('userName');
                localStorage.removeItem('userRole');
                navigate('/');
                return;
            }
            setError('Error al descargar el informe');
        } finally {
            setDownloadingReport(false);
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">
                    Panel de Administración
                </Typography>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<BsDownload />}
                    onClick={downloadReport}
                    disabled={downloadingReport}
                    sx={{ minWidth: 200 }}
                >
                    {downloadingReport ? 'Generando PDF...' : 'Descargar Informe PDF'}
                </Button>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
                    {success}
                </Alert>
            )}

            {/* Últimos 5 usuarios registrados */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Últimos 5 Usuarios Registrados
                    </Typography>
                    <TableContainer component={Paper}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Usuario</TableCell>
                                    <TableCell>Nombre</TableCell>
                                    <TableCell>Email</TableCell>
                                    <TableCell>Rol</TableCell>
                                    <TableCell>Fecha de Registro</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {lastUsers.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell>{user.username}</TableCell>
                                        <TableCell>{user.name}</TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell>
                                            <Chip 
                                                label={user.role} 
                                                color={getRoleColor(user.role)}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>ID: {user.id}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>

            {/* Gestión de usuarios */}
            <Card>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Gestión de Usuarios
                    </Typography>
                    <TableContainer component={Paper}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Usuario</TableCell>
                                    <TableCell>Nombre</TableCell>
                                    <TableCell>Email</TableCell>
                                    <TableCell>Rol Actual</TableCell>
                                    <TableCell>Cambiar Rol</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {allUsers.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell>{user.username}</TableCell>
                                        <TableCell>{user.name}</TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell>
                                            <Chip 
                                                label={user.role} 
                                                color={getRoleColor(user.role)}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <FormControl size="small" sx={{ minWidth: 120 }}>
                                                <Select
                                                    value={selectedRole[user.username] || user.role}
                                                    onChange={(e) => {
                                                        setSelectedRole({
                                                            ...selectedRole,
                                                            [user.username]: e.target.value
                                                        });
                                                    }}
                                                    displayEmpty
                                                >
                                                    <MenuItem value="USER">USER</MenuItem>
                                                    <MenuItem value="ADMIN">ADMIN</MenuItem>
                                                </Select>
                                            </FormControl>
                                            {selectedRole[user.username] && selectedRole[user.username] !== user.role && (
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    onClick={() => handleRoleChange(user.username, selectedRole[user.username])}
                                                    sx={{ ml: 1 }}
                                                >
                                                    Actualizar
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>
        </Box>
    );
};

export default Admin;
