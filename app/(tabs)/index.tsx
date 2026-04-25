import { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, useWindowDimensions } from 'react-native';
import { CircleArrowDown as ArrowDownCircle, CircleArrowUp as ArrowUpCircle, Package, TrendingUp } from 'lucide-react-native';
import { getDashboardStats } from '@/lib/mockStore';
import { Colors } from '@/constants/colors';

type DashboardStats = {
  totalMasuk: number;
  totalKeluar: number;
  sisaStok: number;
  totalNilai: number;
};

export default function DashboardScreen() {
  const { width } = useWindowDimensions();
  const [stats, setStats] = useState<DashboardStats>({
    totalMasuk: 0,
    totalKeluar: 0,
    sisaStok: 0,
    totalNilai: 0,
  });
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    const next = await getDashboardStats();
    setStats(next);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchStats();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const formatNumber = (n: number) => n.toLocaleString('id-ID');

  const contentStyle = useMemo(() => {
    const horizontal = width >= 768 ? Math.max(16, Math.floor((width - 720) / 2)) : 16;
    return { paddingHorizontal: horizontal as number };
  }, [width]);

  const cardWidth = useMemo(() => {
    // Responsive: 1 column on very small, 2 on phones, 3+ on tablets/web
    const gap = 12;
    const padding = width >= 768 ? Math.max(16, Math.floor((width - 720) / 2)) : 16;
    const available = width - padding * 2;
    const cols = width >= 1024 ? 4 : width >= 768 ? 3 : width >= 360 ? 2 : 1;
    return Math.floor((available - gap * (cols - 1)) / cols);
  }, [width]);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary600} />}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Samakai Desa Bara</Text>
        <Text style={styles.headerSubtitle}>Pencatatan Jagung</Text>
      </View>

      <View style={[styles.statsGrid, contentStyle]}>
        <View style={[styles.statCard, { borderLeftColor: Colors.primary500, width: cardWidth }]}>
          <View style={styles.statIconWrap}>
            <ArrowDownCircle size={24} color={Colors.primary600} />
          </View>
          <Text style={styles.statLabel}>Jagung Masuk</Text>
          <Text style={[styles.statValue, { color: Colors.primary700 }]}>
            {formatNumber(stats.totalMasuk)} kg
          </Text>
        </View>

        <View style={[styles.statCard, { borderLeftColor: Colors.warning500, width: cardWidth }]}>
          <View style={styles.statIconWrap}>
            <ArrowUpCircle size={24} color={Colors.warning500} />
          </View>
          <Text style={styles.statLabel}>Jagung Keluar</Text>
          <Text style={[styles.statValue, { color: Colors.warning500 }]}>
            {formatNumber(stats.totalKeluar)} kg
          </Text>
        </View>

        <View style={[styles.statCard, { borderLeftColor: Colors.info500, width: cardWidth }]}>
          <View style={styles.statIconWrap}>
            <Package size={24} color={Colors.info500} />
          </View>
          <Text style={styles.statLabel}>Sisa Stok</Text>
          <Text style={[styles.statValue, { color: Colors.info500 }]}>
            {formatNumber(stats.sisaStok)} kg
          </Text>
        </View>

        <View style={[styles.statCard, { borderLeftColor: Colors.success500, width: cardWidth }]}>
          <View style={styles.statIconWrap}>
            <TrendingUp size={24} color={Colors.success500} />
          </View>
          <Text style={styles.statLabel}>Total Nilai</Text>
          <Text style={[styles.statValue, { color: Colors.success500 }]}>
            Rp {formatNumber(stats.totalNilai)}
          </Text>
        </View>
      </View>

      <View style={[styles.infoSection, contentStyle]}>
        <Text style={styles.infoTitle}>Informasi</Text>
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            Gunakan tab <Text style={styles.infoBold}>Masuk</Text> untuk mencatat jagung yang diterima dari petani.
          </Text>
          <Text style={styles.infoText}>
            Gunakan tab <Text style={styles.infoBold}>Keluar</Text> untuk mencatat pengiriman jagung.
          </Text>
          <Text style={styles.infoText}>
            Cek tab <Text style={styles.infoBold}>Riwayat</Text> untuk melihat semua transaksi.
          </Text>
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
  header: {
    backgroundColor: Colors.primary600,
    paddingTop: 48,
    paddingBottom: 32,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.primary200,
    marginTop: 4,
    fontWeight: '500',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: -16,
    gap: 12,
  },
  statCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  statIconWrap: {
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.neutral500,
    fontWeight: '500',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  infoSection: {
    paddingHorizontal: 16,
    marginTop: 24,
    marginBottom: 32,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.neutral800,
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  infoText: {
    fontSize: 14,
    color: Colors.neutral600,
    lineHeight: 22,
  },
  infoBold: {
    fontWeight: '700',
    color: Colors.primary700,
  },
});
