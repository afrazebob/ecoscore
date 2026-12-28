import React from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { FORTALEZA } from '../constants/config';
import { hasCoordinates } from '../utils/geo';

export default function EcopointsMap({ ecopoints, showUser, onPick, region, style }) {
  const points = ecopoints.filter(hasCoordinates);
  return (
    <MapView
      style={[styles.mapStyle, style]}
      initialRegion={region || FORTALEZA}
      showsUserLocation={Boolean(showUser)}
    >
      {points.map((e) => (
        <Marker
          key={e.id}
          coordinate={{ latitude: e.latitude, longitude: e.longitude }}
          title={e.name}
          description={e.address}
          onCalloutPress={() => onPick && onPick(e)}
        />
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  mapStyle: { flex: 1, borderRadius: 10 },
});
