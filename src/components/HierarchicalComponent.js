import React, { useRef, useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { HierarchicalVisualization } from './HierarchicalVisualization';

const HierarchicalComponent = () => {
  const containerRef = useRef(null);
  const dispatch = useDispatch();
  const [hierarchicalViz, setHierarchicalViz] = useState(null);
  
  const data = useSelector(state => state.visualization.data);
  const selectedCommunities = useSelector(state => state.visualization.selectedCommunities);
  const loading = useSelector(state => state.visualization.loading);

  useEffect(() => {
    if (containerRef.current && !hierarchicalViz) {
      const newHierarchicalViz = new HierarchicalVisualization(containerRef.current, dispatch, selectedCommunities);
      setHierarchicalViz(newHierarchicalViz);
    }

    return () => {
      if (hierarchicalViz) {
        hierarchicalViz.destroy();
      }
    };
  }, []);

  useEffect(() => {
    if (hierarchicalViz && data.length > 0) {
      // filtrer les données pour n'afficher que les communautés sélectionnées
      const filteredData = selectedCommunities.length > 0 
        ? data.filter(d => selectedCommunities.includes(d.communityname))
        : data;
      hierarchicalViz.updateData(filteredData);
    }
  }, [hierarchicalViz, data, selectedCommunities]);

  useEffect(() => {
    if (hierarchicalViz) {
      hierarchicalViz.updateSelection(selectedCommunities);
    }
  }, [hierarchicalViz, selectedCommunities]);

  const handleValueAttributeChange = (event) => {
    if (hierarchicalViz) {
      hierarchicalViz.setValueAttribute(event.target.value);
    }
  };

  const clearSelection = () => {
    dispatch({ type: 'visualization/clearSelection' });
  };

  if (loading) {
    return <div>chargement</div>;
  }

  return (
    <div className="visualization-container">
      <div style={{ marginBottom: '15px' }}>
        <label style={{ marginRight: '10px' }}>
          Taille par:
          <select onChange={handleValueAttributeChange} style={{ marginLeft: '5px' }}>
            <option value="ViolentCrimesPerPop">Crimes violents par habitant</option>
            <option value="medIncome">Revenu moyen</option>
            <option value="population">Population</option>
            <option value="perCapInc">Revenu par habitant</option>
            <option value="PctPopUnderPov">Population pauvre</option>
          </select>
        </label>
        <button className="button secondary" onClick={clearSelection}>
          Effacer la sélection
        </button>
      </div>
      <div ref={containerRef}></div>
      <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
        <p>- {selectedCommunities.length > 0 ? `Affiche les ${selectedCommunities.length} communautés sélectionnées` : 'Affiche toutes les communautés'}</p>
        <p>- Couleurs: Vert = Faible crime, Jaune = Crime moyen, Rouge = Crime élevé</p>
      </div>
    </div>
  );
};

export default HierarchicalComponent;
