import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { CircleArrowDown as ArrowDownCircle, User, Phone, MapPin, Droplets, PenTool, Calendar, Clock, Package } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/colors';
import type { JagungMasukWithKarung } from '@/types/database';
import { useLocalSearchParams } from 'expo-router';

export default function DetailMasukScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [data, setData] = useState<JagungMasukWithKarung | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    const { data: result, error } = await supabase
      .from('jagung_masuk')
      .select('*, karung(*)')
      .eq('id', id)
      .maybeSingle();

    if (!error && result) {
      setData(result as JagungMasukWithKarung);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary600} />
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Data tidak ditemukan</Text>
      </View>
    );
  }

  const fmt = (n: number) => n.toLocaleString('id-ID');

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <ArrowDownCircle size={28} color={Colors.white} />
        <Text style={styles.headerTitle}>Detail Jagung Masuk</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Petani</Text>

          <View style={styles.row}>
            <User size={18} color={Colors.primary600} />
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>Nama Petani</Text>
              <Text style={styles.rowValue}>{data.nama_petani}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <Phone size={18} color={Colors.primary600} />
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>No HP</Text>
              <Text style={styles.rowValue}>{data.no_hp || '-'}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <MapPin size={18} color={Colors.primary600} />
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>Alamat</Text>
              <Text style={styles.rowValue}>{data.alamat || '-'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Detail</Text>

          <View style={styles.row}>
            <Droplets size={18} color={Colors.primary600} />
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>Kadar Air</Text>
              <Text style={styles.rowValue}>{data.kadar_air}%</Text>
            </View>
          </View>

          <View style={styles.row}>
            <PenTool size={18} color={Colors.primary600} />
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>Juru Catat</Text>
              <Text style={styles.rowValue}>{data.juru_catat}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <Calendar size={18} color={Colors.primary600} />
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>Tanggal</Text>
              <Text style={styles.rowValue}>{data.tanggal}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <Clock size={18} color={Colors.primary600} />
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>Jam</Text>
              <Text style={styles.rowValue}>{data.jam}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daftar Karung</Text>

          {data.karung && data.karung.length > 0 ? (
            data.karung.map((k, i) => (
              <View key={k.id} style={styles.karungItem}>
                <View style={styles.karungBadge}>
                  <Text style={styles.karungBadgeText}>{i + 1}</Text>
                </View>
                <Text style={styles.karungWeight}>{fmt(Number(k.berat))} kg</Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>Tidak ada data karung</Text>
          )}
        </View>

        <View style={styles.totalCard}>
          <Package size={24} color={Colors.primary700} />
          <View style={styles.totalContent}>
            <Text style={styles.totalLabel}>Total Berat</Text>
            <Text style={styles.totalValue}>{fmt(Number(data.total_berat))} kg</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.neutral50,
  },
  errorText: {
    fontSize: 15,
    color: Colors.neutral400,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary600,
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: 20,
    gap: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.white,
  },
  content: {
    padding: 16,
  },
  section: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.neutral800,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 10,
  },
  rowContent: {
    flex: 1,
  },
  rowLabel: {
    fontSize: 11,
    color: Colors.neutral400,
    fontWeight: '500',
    marginBottom: 2,
  },
  rowValue: {
    fontSize: 14,
    color: Colors.neutral800,
    fontWeight: '600',
  },
  karungItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral100,
    gap: 10,
  },
  karungBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  karungBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary700,
  },
  karungWeight: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.neutral700,
  },
  emptyText: {
    fontSize: 13,
    color: Colors.neutral400,
    textAlign: 'center',
    paddingVertical: 8,
  },
  totalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary50,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.primary200,
    gap: 14,
    marginBottom: 32,
  },
  totalContent: {
    flex: 1,
  },
  totalLabel: {
    fontSize: 13,
    color: Colors.primary600,
    fontWeight: '500',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary700,
  },
});
