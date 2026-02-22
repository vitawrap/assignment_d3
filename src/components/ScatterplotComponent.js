import React, { useRef, useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Scatterplot } from './Scatterplot';

const ScatterplotComponent = () => {
  const containerRef = useRef(null);
  const dispatch = useDispatch();
  const [scatterplot, setScatterplot] = useState(null);
  
  const data = useSelector(state => state.visualization.data);
  const selectedCommunities = useSelector(state => state.visualization.selectedCommunities);
  const loading = useSelector(state => state.visualization.loading);

  useEffect(() => {
    if (containerRef.current && !scatterplot) {
      const newScatterplot = new Scatterplot(containerRef.current, dispatch, selectedCommunities);
      setScatterplot(newScatterplot);
    }

    return () => {
      if (scatterplot) {
        scatterplot.destroy();
      }
    };
  }, []);

  useEffect(() => {
    if (scatterplot && data.length > 0) {
      scatterplot.updateData(data);
    }
  }, [scatterplot, data]);

  useEffect(() => {
    if (scatterplot) {
      scatterplot.updateSelection(selectedCommunities);
    }
  }, [scatterplot, selectedCommunities]);

  const handleXAxisChange = (event) => {
    if (scatterplot) {
      scatterplot.setAttributes(event.target.value, scatterplot.yAttribute);
    }
  };

  const handleYAxisChange = (event) => {
    if (scatterplot) {
      scatterplot.setAttributes(scatterplot.xAttribute, event.target.value);
    }
  };

  const clearSelection = () => {
    dispatch({ type: 'visualization/clearSelection' });
    if (scatterplot) {
      scatterplot.clearBrush();
    }
  };

  if (loading) {
    return <div className="loading">chargement...</div>;
  }

  return (
    <div className="visualization-container">
      <div style={{ marginBottom: '15px' }}>
        <label style={{ marginRight: '10px' }}>
          Axe X :
          <select onChange={handleXAxisChange} style={{ marginLeft: '5px' }}>
            <option value="medIncome">Revenu moyen</option>
            <option value="population">Population</option>
            <option value="racepctblack">% Pop Noire</option>
            <option value="racePctWhite">% Pop Blanche</option>
            <option value="PctUnemployed">% Chômage</option>
            <option value="perCapInc">Revenu par habitant</option>
          </select>
        </label>
        <label style={{ marginRight: '10px' }}>
          Axe Y :
          <select onChange={handleYAxisChange} style={{ marginLeft: '5px' }}>
            <option value="ViolentCrimesPerPop">Crimes violents par habitant</option>
            <option value="medIncome">Revenu moyen</option>
            <option value="population">Population</option>
            <option value="PctPopUnderPov">Population pauvre</option>
            <option value="PctUnemployed">Sans emploi</option>
          </select>
        </label>
        <button className="button secondary" onClick={clearSelection}>
          Effacer la sélection
        </button>
      </div>
      <div ref={containerRef}></div>
      <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
        <p>- {selectedCommunities.length} communautés sélectionnées</p>
        <p>- Cliquez sur des points individuels pour sélectionner/désélectionner</p>
      </div>
    </div>
  );
};

export default ScatterplotComponent;
