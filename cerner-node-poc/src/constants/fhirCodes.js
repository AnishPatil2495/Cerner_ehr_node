'use strict';

// LOINC codes used to identify vital sign observations
const VITAL_LOINC_CODES = [
  '55284-4',  // Blood Pressure panel
  '8480-6',   // Systolic BP
  '8462-4',   // Diastolic BP
  '8867-4',   // Heart rate
  '9279-1',   // Respiratory rate
  '8310-5',   // Body temperature
  '8302-2',   // Body height
  '29463-7',  // Body weight
  '39156-5',  // BMI
];

const VITAL_DISPLAY_NAMES = {
  '55284-4': 'Blood Pressure',
  '8480-6': 'Systolic Blood Pressure',
  '8462-4': 'Diastolic Blood Pressure',
  '8867-4': 'Heart Rate',
  '9279-1': 'Respiratory Rate',
  '8310-5': 'Temperature',
  '8302-2': 'Height',
  '29463-7': 'Weight',
  '39156-5': 'BMI',
};

module.exports = { VITAL_LOINC_CODES, VITAL_DISPLAY_NAMES };
