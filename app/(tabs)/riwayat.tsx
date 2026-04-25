import { useMemo, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { CircleArrowDown as ArrowDownCircle, CircleArrowUp as ArrowUpCircle, Search } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { useRouter } from 'expo-router';
import type { JagungMasuk, JagungKeluar } from '@/types/database';
import { listKeluar, listMasuk } from '@/lib/mockStore';

type RiwayatItem = {
  type: 'masuk' | 'keluar';
  id: string;
  title: string;
  detail: string;
  weight: number;
  date: string;
};

export default function RiwayatScreen() {
  const { width } = useWindowDimensions();
  const [items, setItems] = useState<RiwayatItem[]>([]);
  const [filter, setFilter] = useState<'semua' | 'masuk' | 'keluar'>('semua');
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const fetchData = async () => {
    const [masukData, keluarData] = await Promise.all([listMasuk(), listKeluar()]);

    const masukItems: RiwayatItem[] = (masukData || []).map((m: JagungMasuk) => ({
      type: 'masuk',
      id: m.id,
      title: m.nama_petani,
      detail: `KA: ${m.kadar_air}% | ${m.juru_catat}`,
      weight: Number(m.total_berat),
      date: m.tanggal,
    }));

    const keluarItems: RiwayatItem[] = (keluarData || []).map((k: JagungKeluar) => ({
      type: 'keluar',
      id: k.id,
      title: k.tujuan,
      detail: `${k.driver} | ${k.no_polisi}`,
      weight: Number(k.total_berat),
      date: k.tanggal,
    }));

    const all = [...masukItems, ...keluarItems].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    setItems(all);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = items.filter((item) => {
    if (filter === 'semua') return true;
    return item.type === filter;
  });

  const handlePress = (item: RiwayatItem) => {
    if (item.type === 'masuk') {
      router.push(`/detail-masuk/${item.id}`);
    } else {
      router.push(`/detail-keluar/${item.id}`);
    }
  };

  const contentStyle = useMemo(() => {
    const horizontal = width >= 768 ? Math.max(16, Math.floor((width - 720) / 2)) : 16;
    return { paddingHorizontal: horizontal as number };
  }, [width]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Riwayat</Text>
        <Text style={styles.headerSubtitle}>Semua transaksi</Text>
      </View>

      <View style={[styles.filterRow, contentStyle]}>
        {(['semua', 'masuk', 'keluar'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'semua' ? 'Semua' : f === 'masuk' ? 'Masuk' : 'Keluar'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={contentStyle}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary600} />}
      >
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Search size={48} color={Colors.neutral300} />
            <Text style={styles.emptyText}>Belum ada data</Text>
          </View>
        ) : (
          filtered.map((item) => (
            <TouchableOpacity
              key={`${item.type}-${item.id}`}
              style={styles.card}
              onPress={() => handlePress(item)}
            >
              <View
                style={[
                  styles.cardIcon,
                  item.type === 'masuk'
                    ? { backgroundColor: Colors.primary50 }
                    : { backgroundColor: Colors.warning50 },
                ]}
              >
                {item.type === 'masuk' ? (
                  <ArrowDownCircle size={22} color={Colors.primary600} />
                ) : (
                  <ArrowUpCircle size={22} color={Colors.warning500} />
                )}
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardDetail}>{item.detail}</Text>
                <Text style={styles.cardDate}>{item.date}</Text>
              </View>
              <View style={styles.cardWeight}>
                <Text
                  style={[
                    styles.cardWeightValue,
                    item.type === 'masuk'
                      ? { color: Colors.primary700 }
                      : { color: Colors.warning500 },
                  ]}
                >
                  {item.weight.toLocaleString('id-ID')}
                </Text>
                <Text style={styles.cardWeightUnit}>kg</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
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
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.white,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.primary200,
    marginTop: 4,
    fontWeight: '500',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: -16,
    gap: 8,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.white,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.neutral200,
  },
  filterBtnActive: {
    backgroundColor: Colors.primary600,
    borderColor: Colors.primary600,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.neutral600,
  },
  filterTextActive: {
    color: Colors.white,
  },
  list: {
    marginTop: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.neutral800,
    marginBottom: 2,
  },
  cardDetail: {
    fontSize: 12,
    color: Colors.neutral500,
    marginBottom: 2,
  },
  cardDate: {
    fontSize: 11,
    color: Colors.neutral400,
  },
  cardWeight: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  cardWeightValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  cardWeightUnit: {
    fontSize: 11,
    color: Colors.neutral400,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 64,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.neutral400,
    fontWeight: '500',
  },
});
