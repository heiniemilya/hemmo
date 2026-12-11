import React from 'react';
import { View, ScrollView, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';

const LEADERBOARD = [
  { id: '1', name: 'Ulla', tasks: 12, color: '#d4af37' }, // Kulta
  { id: '2', name: 'Seppo', tasks: 9, color: '#9aa5b1' },  // Hopea
  { id: '3', name: 'Kari', tasks: 7, color: '#cd7f32' },   // Pronssi
];

const MAX_TASKS = Math.max(...LEADERBOARD.map((m) => m.tasks));

export default function HouseholdScreen() {
  const handleInvitePress = () => {
    const msg = 'Kutsuominaisuus on kehitysvaiheessa';
    Platform.OS === 'web' ? window.alert(msg) : alert(msg);
  };

  return (
    <ScrollView
    style={styles.container}
    contentContainerStyle={styles.contentContainer}
  >
      {/* Yläkortti: Kotitalous, erottuva tunnistelaatikko ja jäsenpillit */}
      <View style={styles.headerCard}>
        <View style={styles.headerTop}>
          <View style={styles.titleRow}>
            <FontAwesome6 name="house-chimney" size={18} color="#568091" />
            <Text style={styles.householdName}>Meidän kotitalous</Text>
          </View>
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => {
              const msg = 'Kotitalouden asetukset ovat kehitysvaiheessa.';
              Platform.OS === 'web' ? window.alert(msg) : alert(msg);
            }}
          >
            <FontAwesome6 name="gear" size={18} color="#568091" />
          </TouchableOpacity>
        </View>

        {/* Erottuva tunnistelaatikko */}
        <TouchableOpacity
          style={styles.codeBox}
          onPress={() => {
            const msg = 'Kutsukoodi KOTI-482 kopioitu!';
            Platform.OS === 'web' ? window.alert(msg) : alert(msg);
          }}
        >
          <Text style={styles.codeBoxLabel}>TUNNISTE</Text>
          <View style={styles.codeValueRow}>
            <Text style={styles.codeBoxValue}>KOTI-482</Text>
            <FontAwesome6 name="copy" size={14} color="#568091" />
          </View>
        </TouchableOpacity>

        {/* Jäsenet */}
        <View style={styles.pillsContainer}>
          {LEADERBOARD.map((member) => (
            <View key={member.id} style={styles.memberPill}>
              <Text style={styles.memberPillText}>{member.name}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Leaderboard-otsikko */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>PISTETILANNE</Text>
        <Text style={styles.sectionPeriod}>Tämä kuukausi</Text>
      </View>

      {/* Pistetaulukko */}
      {LEADERBOARD.map((member, index) => {
        const rank = index + 1;
        const barWidth = `${Math.round((member.tasks / MAX_TASKS) * 100)}%` as const;

        return (
          <View key={member.id} style={styles.rankCard}>
            <View style={styles.rankRow}>
              {/* Sijoitus / Pokaali */}
              <View style={[styles.rankBadge, { backgroundColor: member.color }]}>
                {rank === 1 ? (
                  <FontAwesome6 name="trophy" size={14} color="#ffffff" />
                ) : (
                  <Text style={styles.rankNumber}>{rank}</Text>
                )}
              </View>

              {/* Nimi */}
              <View style={styles.memberInfo}>
                <Text style={styles.memberName}>{member.name}</Text>
              </View>

              {/* Suoritetut tehtävät */}
              <View style={styles.pointsBox}>
                <Text style={styles.pointsValue}>{member.tasks}</Text>
                <Text style={styles.pointsLabel}>tehty</Text>
              </View>
            </View>

            {/* Visuaalinen edistymispalkki */}
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: barWidth }]} />
            </View>
          </View>
        );
      })}

      {/* Kutsupainike */}
      <TouchableOpacity style={styles.inviteButton} onPress={handleInvitePress}>
        <FontAwesome6 name="user-plus" size={16} color="#ffffff" />
        <Text style={styles.inviteButtonText}>Kutsu uusi osallistuja</Text>
      </TouchableOpacity>

      <Text style={styles.demoNote}>
        Esikatselunäkymä – käyttäjähallinta ja kutsulinkit ovat kehitysvaiheessa.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f8',
  },
  contentContainer: {
    padding: 12,
    paddingBottom: 20, 
  },
  headerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#e0e2e9',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  householdName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#426f80',
  },
  settingsButton: {
    padding: 4,
  },
  codeBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f4f8fa',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#89b0bf',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  codeBoxLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#568091',
    letterSpacing: 1,
  },
  codeValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  codeBoxValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#426f80',
    letterSpacing: 1,
  },
  pillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  memberPill: {
    backgroundColor: '#d6e1e6',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  memberPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#234754',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  sectionTitle: {
    marginLeft: 3,
    fontSize: 13,
    fontWeight: 'bold',
    color: '#568091',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  sectionPeriod: {
    fontSize: 12,
    color: '#888888',
    marginRight: 3,
  },
  rankCard: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e2e9',
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankNumber: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  pointsBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  pointsValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#426f80',
  },
  pointsLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#89b0bf',
  },
  progressTrack: {
    height: 6,
    backgroundColor: '#eef3f5',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#568091',
    borderRadius: 3,
  },
  inviteButton: {
    flexDirection: 'row',
    backgroundColor: '#568091',
    padding: 15,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
  },
  inviteButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  demoNote: {
    textAlign: 'center',
    fontSize: 12,
    color: '#888',
    marginTop: 16,
  },
});