import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../api/axios';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const Reports = () => {
    const { toggleSidebar } = useOutletContext();
    const [predictions, setPredictions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [selectedPredictions, setSelectedPredictions] = useState([]);
    const [filterCrop, setFilterCrop] = useState('');
    const [filterState, setFilterState] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const userRes = await api.get('/auth/user');
            setUser(userRes.data);

            // Fetch user's own predictions from Prediction model
            const predRes = await api.get('/predictions/user');

            console.log('Predictions response:', predRes.data);
            setPredictions(predRes.data || []);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching data:', err);
            setLoading(false);
        }
    };

    const handleSelectPrediction = (predictionId) => {
        setSelectedPredictions(prev => {
            if (prev.includes(predictionId)) {
                return prev.filter(id => id !== predictionId);
            } else {
                return [...prev, predictionId];
            }
        });
    };

    const handleSelectAll = () => {
        if (selectedPredictions.length === filteredPredictions.length) {
            setSelectedPredictions([]);
        } else {
            setSelectedPredictions(filteredPredictions.map(p => p._id));
        }
    };

    const generatePDF = (prediction) => {
        try {
            console.log('Starting PDF generation for:', prediction);
            const doc = new jsPDF();

            // Header
            doc.setFillColor(34, 139, 34);
            doc.rect(0, 0, 210, 40, 'F');

            doc.setTextColor(255, 255, 255);
            doc.setFontSize(24);
            doc.setFont(undefined, 'bold');
            doc.text('Crop Yield Prediction Report', 105, 20, { align: 'center' });

            doc.setFontSize(12);
            doc.setFont(undefined, 'normal');
            doc.text('CropYield Prediction System', 105, 30, { align: 'center' });

            // Reset text color
            doc.setTextColor(0, 0, 0);

            // User Information
            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            doc.text(`Generated on: ${new Date().toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })}`, 14, 50);

            if (user) {
                doc.text(`Farmer: ${user.name}`, 14, 56);
                doc.text(`Location: ${user.location || 'N/A'}`, 14, 62);
            }

            // Prediction Details
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(16);
            doc.setFont(undefined, 'bold');
            doc.text('Prediction Details', 14, 75);

            // Prediction Info Table
            const predictionData = [
                ['Crop', prediction.crop || 'N/A'],
                ['State', prediction.state || 'N/A'],
                ['Soil Type', prediction.soilType || 'N/A'],
                ['Season', prediction.season || 'N/A'],
                ['Area (hectares)', prediction.area || 'N/A'],
                ['Rainfall (mm)', prediction.rainfall || 'N/A'],
                ['Fertilizer (kg)', prediction.fertilizer || 'N/A'],
                ['Pesticide (kg)', prediction.pesticide || 'N/A']
            ];

            autoTable(doc, {
                startY: 80,
                head: [['Parameter', 'Value']],
                body: predictionData,
                theme: 'striped',
                headStyles: { fillColor: [34, 139, 34], textColor: 255 },
                margin: { left: 14, right: 14 },
                styles: { fontSize: 11 }
            });

            // Predicted Yield - Highlighted
            const yPos = doc.lastAutoTable.finalY + 15;

            doc.setFillColor(34, 139, 34);
            doc.roundedRect(14, yPos, 182, 25, 3, 3, 'F');

            doc.setTextColor(255, 255, 255);
            doc.setFontSize(14);
            doc.setFont(undefined, 'bold');
            doc.text('Predicted Yield', 105, yPos + 10, { align: 'center' });

            doc.setFontSize(20);
            doc.text(`${prediction.yieldResult || 'N/A'} quintals/hectare`, 105, yPos + 20, { align: 'center' });

            // Recommendations Section
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(14);
            doc.setFont(undefined, 'bold');
            doc.text('Recommendations', 14, yPos + 40);

            doc.setFontSize(10);
            doc.setFont(undefined, 'normal');
            const recommendations = [
                '• Monitor soil moisture levels regularly',
                '• Apply fertilizers as per recommended schedule',
                '• Watch for pest and disease symptoms',
                '• Maintain proper irrigation practices',
                '• Keep records of all farming activities'
            ];

            let recY = yPos + 48;
            recommendations.forEach(rec => {
                doc.text(rec, 14, recY);
                recY += 6;
            });

            // Footer
            doc.setFontSize(8);
            doc.setTextColor(150, 150, 150);
            doc.text('This is a computer-generated report from CropYield Prediction System', 105, 280, { align: 'center' });
            doc.text(`Report ID: ${prediction._id}`, 105, 285, { align: 'center' });

            // Save PDF
            const fileName = `Prediction_${prediction.crop}_${new Date().toISOString().split('T')[0]}.pdf`;
            console.log('Attempting to save PDF as:', fileName);
            doc.save(fileName);
            console.log('PDF saved successfully!');
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert(`Error generating PDF: ${error.message}\nPlease check the console for details.`);
        }
    };

    const generateBulkPDF = () => {
        try {
            const selectedPreds = predictions.filter(p => selectedPredictions.includes(p._id));

            if (selectedPreds.length === 0) {
                alert('Please select at least one prediction to generate report');
                return;
            }

            console.log('Generating bulk PDF for', selectedPreds.length, 'predictions');
            const doc = new jsPDF();

            // Header
            doc.setFillColor(34, 139, 34);
            doc.rect(0, 0, 210, 40, 'F');

            doc.setTextColor(255, 255, 255);
            doc.setFontSize(24);
            doc.setFont(undefined, 'bold');
            doc.text('Bulk Prediction Report', 105, 20, { align: 'center' });

            doc.setFontSize(12);
            doc.setFont(undefined, 'normal');
            doc.text(`${selectedPreds.length} Predictions`, 105, 30, { align: 'center' });

            // Reset text color
            doc.setTextColor(0, 0, 0);

            // User Information
            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            doc.text(`Generated on: ${new Date().toLocaleDateString('en-IN')}`, 14, 50);

            if (user) {
                doc.text(`Farmer: ${user.name}`, 14, 56);
            }

            // Summary Table
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(14);
            doc.setFont(undefined, 'bold');
            doc.text('Predictions Summary', 14, 70);

            const tableData = selectedPreds.map((pred, index) => [
                index + 1,
                pred.crop || 'N/A',
                pred.soilType || 'N/A',
                pred.season || 'N/A',
                `${pred.area || 'N/A'} ha`,
                `${pred.rainfall || 'N/A'} mm`,
                `${pred.fertilizer || 'N/A'} kg`,
                `${pred.pesticide || 'N/A'} kg`,
                `${pred.yieldResult || 'N/A'} q/ha`
            ]);

            autoTable(doc, {
                startY: 75,
                head: [['#', 'Crop', 'Soil', 'Season', 'Area', 'Rain', 'Fert.', 'Pest.', 'Yield']],
                body: tableData,
                theme: 'striped',
                headStyles: { fillColor: [34, 139, 34], textColor: 255 },
                margin: { left: 10, right: 10 },
                styles: { fontSize: 8, cellPadding: 2 }
            });

            // Footer
            doc.setFontSize(8);
            doc.setTextColor(150, 150, 150);
            doc.text('CropYield Prediction System - Bulk Report', 105, 285, { align: 'center' });

            // Save PDF
            const fileName = `Bulk_Predictions_${new Date().toISOString().split('T')[0]}.pdf`;
            console.log('Saving bulk PDF as:', fileName);
            doc.save(fileName);
            console.log('Bulk PDF saved successfully!');
        } catch (error) {
            console.error('Error generating bulk PDF:', error);
            alert(`Error generating bulk PDF: ${error.message}`);
        }
    };

    // Filter predictions
    const filteredPredictions = predictions.filter(pred => {
        const cropMatch = filterCrop === '' || pred.crop === filterCrop;
        const stateMatch = filterState === '' || pred.state === filterState;
        return cropMatch && stateMatch;
    });

    const uniqueCrops = [...new Set(predictions.map(p => p.crop))].sort();
    const uniqueStates = [...new Set(predictions.map(p => p.state))].sort();

    return (
        <div className="container-fluid py-4">
            {/* Mobile Header */}
            <div className="d-md-none mb-3 d-flex justify-content-between align-items-center px-2">
                <h2 className="fw-bold text-success mb-0">
                    <i className="bi bi-file-earmark-text me-2"></i>Reports
                </h2>
                <button className="btn btn-success" onClick={toggleSidebar}>
                    <i className="bi bi-list fs-4"></i>
                </button>
            </div>

            {/* Header */}
            <div className="row mb-4">
                <div className="col-12">
                    <div className="card border-0 shadow-sm bg-gradient" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                        <div className="card-body text-white p-4">
                            <h2 className="mb-2">
                                <i className="bi bi-file-earmark-pdf me-2"></i>
                                Prediction Reports
                            </h2>
                            <p className="mb-0 opacity-75">Generate and download PDF reports for your crop yield predictions</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters and Actions */}
            <div className="row mb-4">
                <div className="col-12">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body">
                            <div className="row g-3 align-items-end">
                                <div className="col-md-3">
                                    <label className="form-label fw-bold">Filter by Crop</label>
                                    <select
                                        className="form-select"
                                        value={filterCrop}
                                        onChange={(e) => setFilterCrop(e.target.value)}
                                    >
                                        <option value="">All Crops</option>
                                        {uniqueCrops.map(crop => (
                                            <option key={crop} value={crop}>{crop}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-3">
                                    <label className="form-label fw-bold">Filter by State</label>
                                    <select
                                        className="form-select"
                                        value={filterState}
                                        onChange={(e) => setFilterState(e.target.value)}
                                    >
                                        <option value="">All States</option>
                                        {uniqueStates.map(state => (
                                            <option key={state} value={state}>{state}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-6 text-end">
                                    <button
                                        className="btn btn-success me-2"
                                        onClick={generateBulkPDF}
                                        disabled={selectedPredictions.length === 0}
                                    >
                                        <i className="bi bi-file-earmark-pdf me-2"></i>
                                        Generate Bulk PDF ({selectedPredictions.length})
                                    </button>
                                    <button
                                        className="btn btn-outline-success"
                                        onClick={handleSelectAll}
                                    >
                                        <i className="bi bi-check-all me-2"></i>
                                        {selectedPredictions.length === filteredPredictions.length ? 'Deselect All' : 'Select All'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Predictions List */}
            <div className="row">
                <div className="col-12">
                    <div className="card border-0 shadow-sm">
                        <div className="card-header bg-white py-3">
                            <h5 className="mb-0 fw-bold">
                                <i className="bi bi-list-check me-2 text-success"></i>
                                Your Predictions ({filteredPredictions.length})
                            </h5>
                        </div>
                        <div className="card-body p-0">
                            {loading ? (
                                <div className="text-center py-5">
                                    <div className="spinner-border text-success" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </div>
                                    <p className="mt-3 text-muted">Loading predictions...</p>
                                </div>
                            ) : filteredPredictions.length > 0 ? (
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle mb-0">
                                        <thead className="table-light">
                                            <tr>
                                                <th width="50">
                                                    <input
                                                        type="checkbox"
                                                        className="form-check-input"
                                                        checked={selectedPredictions.length === filteredPredictions.length && filteredPredictions.length > 0}
                                                        onChange={handleSelectAll}
                                                    />
                                                </th>
                                                <th>Crop</th>
                                                <th>State</th>
                                                <th>Soil Type</th>
                                                <th>Season</th>
                                                <th>Area (ha)</th>
                                                <th>Rainfall (mm)</th>
                                                <th>Fertilizer (kg)</th>
                                                <th>Pesticide (kg)</th>
                                                <th>Yield Result</th>
                                                <th>Date</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredPredictions.map((prediction) => (
                                                <tr key={prediction._id}>
                                                    <td>
                                                        <input
                                                            type="checkbox"
                                                            className="form-check-input"
                                                            checked={selectedPredictions.includes(prediction._id)}
                                                            onChange={() => handleSelectPrediction(prediction._id)}
                                                        />
                                                    </td>
                                                    <td>
                                                        <span className="badge bg-success bg-opacity-10 text-success px-3 py-2">
                                                            {prediction.crop}
                                                        </span>
                                                    </td>
                                                    <td>{prediction.state}</td>
                                                    <td>{prediction.soilType}</td>
                                                    <td>{prediction.season}</td>
                                                    <td>{prediction.area}</td>
                                                    <td>{prediction.rainfall}</td>
                                                    <td>{prediction.fertilizer}</td>
                                                    <td>{prediction.pesticide}</td>
                                                    <td>
                                                        <strong className="text-success">
                                                            {prediction.yieldResult} q/ha
                                                        </strong>
                                                    </td>
                                                    <td>
                                                        <small className="text-muted">
                                                            {new Date(prediction.createdAt).toLocaleDateString('en-IN')}
                                                        </small>
                                                    </td>
                                                    <td>
                                                        <button
                                                            className="btn btn-sm btn-outline-success"
                                                            onClick={() => generatePDF(prediction)}
                                                            title="Download PDF Report"
                                                        >
                                                            <i className="bi bi-download me-1"></i>
                                                            PDF
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-5">
                                    <i className="bi bi-inbox fs-1 text-muted d-block mb-3"></i>
                                    <h5 className="text-muted">No Predictions Found</h5>
                                    <p className="text-muted mb-3">
                                        {filterCrop || filterState ? 'Try adjusting your filters' : 'Make your first prediction to generate reports'}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Reports;
