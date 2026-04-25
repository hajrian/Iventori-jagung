import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Image } from 'react-native';
import { CircleArrowUp as ArrowUpCircle, Truck, User, Hash, DollarSign, Calendar, Clock, FileText, Camera, MessageSquare } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/colors';
import type { JagungKeluarWithMasuk } from '@/types/database';
import { useLocalSearchParams } from 'expo-router';

export default function DetailKeluarScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [data, setData] = useState<JagungKeluarWithMasuk | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    const { data: result, error } = await supabase
      .from('jagung_keluar')
      .select('*, jagung_masuk(*)')
      .eq('id', id)
      .maybeSingle();

    if (!error && result) {
      setData(result as JagungKeluarWithMasuk);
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
  const totalNilai = Number(data.total_berat) * Number(data.harga_per_kg);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <ArrowUpCircle size={28} color={Colors.white} />
        <Text style={styles.headerTitle}>Detail Jagung Keluar</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Pengiriman</Text>

          <View style={styles.row}>
            <Truck size={18} color={Colors.primary600} />
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>Tujuan</Text>
              <Text style={styles.rowValue}>{data.tujuan}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <User size={18} color={Colors.primary600} />
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>Driver</Text>
              <Text style={styles.rowValue}>{data.driver}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <Hash size={18} color={Colors.primary600} />
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>No Polisi</Text>
              <Text style={styles.rowValue}>{data.no_polisi || '-'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Detail Harga</Text>

          <View style={styles.row}>
            <DollarSign size={18} color={Colors.primary600} />
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>Harga per kg</Text>
              <Text style={styles.rowValue}>Rp {fmt(Number(data.harga_per_kg))}</Text>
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

        <View style={styles.totalCard}>
          <View>
            <Text style={styles.totalLabel}>Total Berat</Text>
            <Text style={styles.totalValue}>{fmt(Number(data.total_berat))} kg</Text>
          </View>
          <View style={styles.totalDivider} />
          <View>
            <Text style={styles.totalLabel}>Total Nilai</Text>
            <Text style={styles.totalValue}>Rp {fmt(totalNilai)}</Text>
          </View>
        </View>

        {data.jagung_masuk && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Referensi Jagung Masuk</Text>
            <View style={styles.row}>
              <User size={18} color={Colors.primary600} />
              <View style={styles.rowContent}>
                <Text style={styles.rowLabel}>Petani</Text>
                <Text style={styles.rowValue}>{data.jagung_masuk.nama_petani}</Text>
              </View>
            </View>
          </View>
        )}

        {(data.foto_armada || data.foto_nota) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Foto</Text>
            <View style={styles.photoRow}>
              {data.foto_armada ? (
                <View style={styles.photoWrap}>
                  <Image source={{ uri: data.foto_armada }} style={styles.photo} />
                  <View style={styles.photoLabel}>
                    <Camera size={12} color={Colors.white} />
                    <Text style={styles.photoLabelText}>Armada</Text>
                  </View>
                </View>
              ) : null}
              {data.foto_nota ? (
                <View style={styles.photoWrap}>
                  <Image source={{ uri: data.foto_nota }} style={styles.photo} />
                  <View style={styles.photoLabel}>
                    <FileText size={12} color={Colors.white} />
                    <Text style={styles.photoLabelText}>Nota</Text>
                  </View>
                </View>
              ) : null}
            </View>
          </View>
        )}

        {data.keterangan && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Keterangan</Text>
            <View style={styles.row}>
              <MessageSquare size={18} color={Colors.primary600} />
              <View style={styles.rowContent}>
                <Text style={styles.rowValue}>{data.keterangan}</Text>
              </View>
            </View>
          </View>
        )}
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
  totalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary50,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.primary200,
    marginBottom: 12,
    gap: 16,
  },
  totalDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.primary200,
  },
  totalLabel: {
    fontSize: 12,
    color: Colors.primary600,
    fontWeight: '500',
    marginBottom: 4,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.primary700,
  },
  photoRow: {
    flexDirection: 'row',
    gap: 12,
  },
  photoWrap: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: 140,
    resizeMode: 'cover',
  },
  photoLabel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  photoLabelText: {
    fontSize: 11,
    color: Colors.white,
    fontWeight: '600',
  },
});
