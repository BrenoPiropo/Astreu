import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { StateView } from "../components/StateView";
import { theme } from "../constants/Theme";
import { calculateSkyToday, SkyTodayData } from "../services/skyToday";

const time = (value: Date | null) => value ? value.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "—";

export default function SkyTodayScreen() {
  const router = useRouter();
  const [data, setData] = useState<SkyTodayData | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => { (async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== "granted") { setError(true); return; }
    const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    setData(calculateSkyToday(location.coords.latitude, location.coords.longitude));
  })().catch(() => setError(true)); }, []);
  return <View style={styles.root}><Stack.Screen options={{ headerShown:false }} />
    <View style={styles.header}><TouchableOpacity onPress={() => router.back()}><MaterialCommunityIcons name="chevron-left" size={30} color={theme.colors.primary}/></TouchableOpacity><View><Text style={styles.eyebrow}>OBSERVATÓRIO PESSOAL</Text><Text style={styles.title}>Céu de Hoje</Text></View><View style={{width:30}}/></View>
    {!data ? <StateView loading={!error} icon="map-marker-alert-outline" title={error ? "Localização necessária" : "Calculando o céu"} description={error ? "Autorize a localização para calcular o céu visível na sua região." : "Posicionando Lua, Sol e planetas…"}/> :
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.hero}><MaterialCommunityIcons name="moon-waning-crescent" size={48} color={theme.colors.discovery}/><View><Text style={styles.heroTitle}>{data.moonPhase}</Text><Text style={styles.muted}>{data.moonIllumination}% iluminada</Text></View></View>
      <Text style={styles.section}>SOL E LUA</Text><View style={styles.grid}>{[["weather-sunset-up","Nascer do Sol",time(data.sunrise)],["weather-sunset-down","Pôr do Sol",time(data.sunset)],["moonrise","Nascer da Lua",time(data.moonrise)],["moonset","Pôr da Lua",time(data.moonset)]].map(([icon,label,value])=><View key={label} style={styles.metric}><MaterialCommunityIcons name={icon as any} size={23} color={theme.colors.primary}/><Text style={styles.metricValue}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></View>)}</View>
      <Text style={styles.section}>PLANETAS AGORA</Text>{data.planets.map((planet)=><View key={planet.name} style={styles.planet}><View><Text style={styles.planetName}>{planet.name}</Text><Text style={styles.muted}>Altitude {planet.altitude}° · Azimute {planet.azimuth}°</Text></View><View style={[styles.visibility, planet.visible && styles.visibilityOn]}><Text style={[styles.visibilityText, planet.visible && styles.visibilityTextOn]}>{planet.visible ? "ACIMA DO HORIZONTE" : "ABAIXO DO HORIZONTE"}</Text></View></View>)}
    </ScrollView>}
  </View>;
}
const styles=StyleSheet.create({root:{flex:1,backgroundColor:theme.colors.background},header:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",padding:20},eyebrow:{color:theme.colors.primary,fontSize:9,fontWeight:"800",letterSpacing:2},title:{color:theme.colors.text,fontSize:26,fontWeight:"800"},content:{padding:20,paddingBottom:50,maxWidth:900,width:"100%",alignSelf:"center"},hero:{flexDirection:"row",alignItems:"center",gap:18,backgroundColor:theme.colors.surfaceElevated,padding:22,borderRadius:22,borderWidth:1,borderColor:theme.colors.border},heroTitle:{color:theme.colors.text,fontSize:24,fontWeight:"800"},muted:{color:theme.colors.textMuted,fontSize:13,marginTop:3},section:{color:theme.colors.primary,fontSize:10,fontWeight:"800",letterSpacing:2,marginTop:26,marginBottom:10},grid:{flexDirection:"row",flexWrap:"wrap",gap:10},metric:{flexGrow:1,minWidth:150,backgroundColor:theme.colors.surface,padding:16,borderRadius:16,borderWidth:1,borderColor:theme.colors.border},metricValue:{color:theme.colors.text,fontSize:20,fontWeight:"800",marginTop:10},metricLabel:{color:theme.colors.textMuted,fontSize:12,marginTop:3},planet:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",backgroundColor:theme.colors.surface,padding:16,borderRadius:16,borderWidth:1,borderColor:theme.colors.border,marginBottom:9},planetName:{color:theme.colors.text,fontSize:16,fontWeight:"700"},visibility:{backgroundColor:theme.colors.backgroundRaised,paddingHorizontal:9,paddingVertical:6,borderRadius:9},visibilityOn:{backgroundColor:theme.colors.primarySoft},visibilityText:{color:theme.colors.textSubtle,fontSize:8,fontWeight:"800"},visibilityTextOn:{color:theme.colors.primary}});

