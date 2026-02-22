import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import ScatterplotComponent from './components/ScatterplotComponent';
import HierarchicalComponent from './components/HierarchicalComponent';
import { setData, setLoading, setError } from './store';
import * as d3 from 'd3';

function App() {
  const dispatch = useDispatch();
  const loading = useSelector(state => state.visualization.loading);
  const error = useSelector(state => state.visualization.error);

  useEffect(() => {
    const loadData = async () => {
      try {
        dispatch(setLoading(true));
        
        // chargement des données csv
        const data = await d3.csv('/communities.csv');
        
        // traitement des données - conversion des chaines de caractères en nombres
        const processedData = data.map(d => {
          const processed = { ...d };
          
          // conversion des chaines de caractères en nombres
          const numericFields = [
            'population', 'householdsize', 'racepctblack', 'racePctWhite', 'racePctAsian', 'racePctHisp',
            'agePct12t21', 'agePct12t29', 'agePct16t24', 'agePct65up', 'numbUrban', 'pctUrban',
            'medIncome', 'pctWWage', 'pctWFarmSelf', 'pctWInvInc', 'pctWSocSec', 'pctWPubAsst',
            'pctWRetire', 'medFamInc', 'perCapInc', 'whitePerCap', 'blackPerCap', 'indianPerCap',
            'AsianPerCap', 'OtherPerCap', 'HispPerCap', 'NumUnderPov', 'PctPopUnderPov',
            'PctLess9thGrade', 'PctNotHSGrad', 'PctBSorMore', 'PctUnemployed', 'PctEmploy',
            'PctEmplManu', 'PctEmplProfServ', 'PctOccupManu', 'PctOccupMgmtProf', 'MalePctDivorce',
            'MalePctNevMarr', 'FemalePctDiv', 'TotalPctDiv', 'PersPerFam', 'PctFam2Par',
            'PctKids2Par', 'PctYoungKids2Par', 'PctTeen2Par', 'PctWorkMomYoungKids', 'PctWorkMom',
            'NumIlleg', 'PctIlleg', 'NumImmig', 'PctImmigRecent', 'PctImmigRec5', 'PctImmigRec8',
            'PctImmigRec10', 'PctRecentImmig', 'PctRecImmig5', 'PctRecImmig8', 'PctRecImmig10',
            'PctSpeakEnglOnly', 'PctNotSpeakEnglWell', 'PctLargHouseFam', 'PctLargHouseOccup',
            'PersPerOccupHous', 'PersPerOwnOccHous', 'PersPerRentOccHous', 'PctPersOwnOccup',
            'PctPersDenseHous', 'PctHousLess3BR', 'MedNumBR', 'HousVacant', 'PctHousOccup',
            'PctHousOwnOcc', 'PctVacantBoarded', 'PctVacMore6Mos', 'MedYrHousBuilt',
            'PctHousNoPhone', 'PctWOFullPlumb', 'OwnOccLowQuart', 'OwnOccMedVal', 'OwnOccHiQuart',
            'RentLowQ', 'RentMedian', 'RentHighQ', 'MedRent', 'MedRentPctHousInc', 'MedOwnCostPctInc',
            'MedOwnCostPctIncNoMtg', 'NumInShelters', 'NumStreet', 'PctForeignBorn', 'PctBornSameState',
            'PctSameHouse85', 'PctSameCity85', 'PctSameState85', 'LemasSwornFT', 'LemasSwFTPerPop',
            'LemasSwFTFieldOps', 'LemasSwFTFieldPerPop', 'LemasTotalReq', 'LemasTotReqPerPop',
            'PolicReqPerOffic', 'PolicPerPop', 'RacialMatchCommPol', 'PctPolicWhite', 'PctPolicBlack',
            'PctPolicHisp', 'PctPolicAsian', 'PctPolicMinor', 'OfficAssgnDrugUnits', 'NumKindsDrugsSeiz',
            'PolicAveOTWorked', 'LandArea', 'PopDens', 'PctUsePubTrans', 'PolicCars', 'PolicOperBudg',
            'LemasPctPolicOnPatr', 'LemasGangUnitDeploy', 'LemasPctOfficDrugU', 'PolicBudgPerPop',
            'ViolentCrimesPerPop'
          ];
          
          numericFields.forEach(field => {
            if (processed[field] === '' || processed[field] === '?') {
              processed[field] = null;
            } else {
              processed[field] = +processed[field];
            }
          });
          
          return processed;
        }).filter(d => d.communityname && d.communityname !== '?'); // filtre les données invalides
        
        dispatch(setData(processedData));
      } catch (err) {
        console.error('Error loading data:', err);
        dispatch(setError('Failed to load data. Please make sure communities.csv is available.'));
      }
    };

    loadData();
  }, [dispatch]);

  if (error) {
    return (
      <div className="app">
        <div className="error">
          <h2>Error</h2>
          <p>{error}</p>
          <p>communities.csv doit être dans public.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <h2>Visualisation de données de criminalité</h2>
      {loading ? (
        <div className="loading">chargement des données...</div>
      ) : (
        <>
          <div className="visualizations">
            <table style={{border: '1px solid black'}}>
              <tr>
                <td><ScatterplotComponent /></td>
                <td><HierarchicalComponent /></td>
              </tr>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
