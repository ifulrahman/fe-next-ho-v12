'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useState, useRef, useEffect, Suspense } from 'react';
import {
    Box,
    Button,
    Container,
    Group,
} from '@mantine/core';

// Import Components
import TopHeader from '../../_components/shared/TopHeader';
import QueueSidebarList from '../../_components/pengisian/QueueSidebarList';
import PengisianHeader from '../../_components/pengisian/PengisianHeader';
import AssessmentAwalTab from '../../_components/pengisian/tabs/AssessmentAwalTab';
import KonsultasiTab from '../../_components/pengisian/tabs/KonsultasiTab';

// Dummy data antrean (sinkron dengan consultation-v3/page.tsx)
const ALL_QUEUES = [
    {
        queueNumber: 'B001',
        name: 'Cahyadi Andika Halim',
        doctor: 'dr. Nurrul Izzah Riani',
        service: 'Konsultasi Tatap Muka',
        date: '10 Oktober 2025',
        location: 'Ruang 201',
        payment: 'Pribadi',
        status: 'Prioritas',
        statusColor: 'red',
        secondaryStatus: 'Berlangsung',
        secondaryStatusColor: 'orange',
        patientInfo: {
            fullName: 'Cahyadi Andika Halim',
            noRME: 'B001',
            gender: 'Laki-laki',
            birthDate: '10 - 10 - 2004 (20)',
            complaint: 'Pasien memiliki alergi kasang-kasangan, udang, dan debu',
            vitalCheck: '-',
        },
    },
    {
        queueNumber: 'B002',
        name: 'Cahyadi Andika Halim',
        doctor: 'dr. Nurrul Izzah Riani',
        service: 'Konsultasi Tatap Muka',
        date: '10 Oktober 2025',
        location: 'Ruang 201',
        payment: 'Pribadi',
        status: 'ICD',
        statusColor: 'blue',
        secondaryStatus: 'Dipanggil',
        secondaryStatusColor: 'cyan',
        patientInfo: {
            fullName: 'Cahyadi Andika Halim',
            noRME: 'B002',
            gender: 'Laki-laki',
            birthDate: '10 - 10 - 2004 (20)',
            complaint: '-',
            vitalCheck: '-',
        },
    },
    {
        queueNumber: 'A001',
        name: 'Siti Aminah',
        doctor: 'dr. Rowena',
        service: 'Telemedicine',
        date: '10 Oktober 2025',
        location: 'Wa.me/6281234567...',
        payment: 'BPJS',
        status: 'Dijadwalkan',
        statusColor: 'orange',
        secondaryStatus: 'Menunggu',
        secondaryStatusColor: 'yellow',
        patientInfo: {
            fullName: 'Siti Aminah',
            noRME: 'A001',
            gender: 'Perempuan',
            birthDate: '15 - 05 - 1995 (29)',
            complaint: 'Kontrol kehamilan rutin',
            vitalCheck: 'TD: 120/80, Nadi: 80x/menit',
        },
    },
    {
        queueNumber: 'C002',
        name: 'Budi Santoso',
        doctor: 'dr. Rowena',
        service: 'Konsultasi Tatap Muka',
        date: '10 Oktober 2025',
        location: 'Ruang 202',
        payment: 'Asuransi',
        status: 'Umum',
        statusColor: 'blue',
        secondaryStatus: 'Dijadwalkan',
        secondaryStatusColor: 'orange',
        patientInfo: {
            fullName: 'Budi Santoso',
            noRME: 'C002',
            gender: 'Laki-laki',
            birthDate: '20 - 08 - 1988 (36)',
            complaint: 'Medical check up tahunan',
            vitalCheck: '-',
        },
    },
    {
        queueNumber: 'C003',
        name: 'Dewi Lestari',
        doctor: 'dr. Eka Ananda',
        service: 'Radiologi Thorax',
        date: '10 Oktober 2025',
        location: 'Ruang 201',
        payment: 'Pribadi',
        status: 'Umum',
        statusColor: 'blue',
        secondaryStatus: 'Dijadwalkan',
        secondaryStatusColor: 'orange',
        patientInfo: {
            fullName: 'Dewi Lestari',
            noRME: 'C003',
            gender: 'Perempuan',
            birthDate: '12 - 03 - 1990 (34)',
            complaint: 'Pemeriksaan thorax',
            vitalCheck: '-',
        },
    },
    {
        queueNumber: 'D001',
        name: 'Ahmad Yani',
        doctor: 'dr. Eka Ananda',
        service: 'Konsultasi Persalinan',
        date: '10 Oktober 2025',
        location: 'Ruang 201',
        payment: 'BPJS',
        status: 'Umum',
        statusColor: 'blue',
        secondaryStatus: 'Dijadwalkan',
        secondaryStatusColor: 'orange',
        patientInfo: {
            fullName: 'Ahmad Yani',
            noRME: 'D001',
            gender: 'Laki-laki',
            birthDate: '08 - 11 - 1992 (32)',
            complaint: 'Kontrol persalinan',
            vitalCheck: '-',
        },
    },
];

function PengisianContent() {
    const params = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();
    const queueNumber = params.queueNumber as string;

    // Baca tab dari URL param (redirect balik dari tambah-pertanyaan)
    const tabFromUrl = searchParams.get('tab');
    const subTabFromUrl = searchParams.get('subTab');

    const [mainTab, setMainTab] = useState(tabFromUrl || 'assessment-awal');

    // Jika ada subTab=hasil, KonsultasiTab perlu tahu untuk auto-switch ke sub-tab Hasil
    // Kita simpan di localStorage agar KonsultasiTab bisa baca
    useEffect(() => {
        if (subTabFromUrl === 'hasil' && typeof window !== 'undefined') {
            localStorage.setItem('konsultasiActiveSubTab', 'hasil');
        }
    }, [subTabFromUrl]);

    // Resizable sidebar
    const [sidebarWidth, setSidebarWidth] = useState(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('queueSidebarWidth');
            return saved ? parseInt(saved, 10) : 200;
        }
        return 200;
    });
    const [isResizing, setIsResizing] = useState(false);
    const sidebarRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('queueSidebarWidth', sidebarWidth.toString());
        }
    }, [sidebarWidth]);

    useEffect(() => {
        if (!isResizing) { return; }

        const handleMouseMove = (e: MouseEvent) => {
            const newWidth = e.clientX;
            if (newWidth >= 150 && newWidth <= 400) { setSidebarWidth(newWidth); }
        };

        const handleMouseUp = () => setIsResizing(false);

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isResizing]);

    const currentQueue = ALL_QUEUES.find((q) => q.queueNumber === queueNumber) || ALL_QUEUES[0];

    const handleQueueSelect = (selectedQueueNumber: string) => {
        router.push(`/consultation-v3/pengisian/${selectedQueueNumber}`);
    };

    const handleSimpan = () => {
        // TODO: Save data logic
    };

    const handleAkhiri = () => {
        router.push('/consultation-v3');
    };

    const handleTambahPertanyaan = (from: string) => {
        router.push(
            `/consultation-v3/pengisian/${queueNumber}/tambah-pertanyaan?from=${from}`
        );
    };

    return (
        <Box className="min-h-screen bg-gray-50">
            <TopHeader
                userRole="Dokter"
                hospitalName="RS Melati"
                branchName="Quality Assurance"
            />

            <Box style={{ display: 'flex', minHeight: 'calc(100vh - 44px)' }}>
                {/* LEFT SIDEBAR */}
                <Box
                    ref={sidebarRef}
                    style={{
                        width: `${sidebarWidth}px`,
                        backgroundColor: '#f8f9fa',
                        borderRight: '1px solid #e9ecef',
                        position: 'relative',
                        minWidth: '150px',
                        maxWidth: '400px',
                    }}
                >
                    <QueueSidebarList
                        queues={ALL_QUEUES}
                        activeQueueNumber={queueNumber}
                        onQueueSelect={handleQueueSelect}
                    />

                    {/* Resize Handle */}
                    <Box
                        onMouseDown={() => setIsResizing(true)}
                        style={{
                            position: 'absolute',
                            top: 0,
                            right: 0,
                            width: '4px',
                            height: '100%',
                            cursor: 'col-resize',
                            backgroundColor: isResizing ? '#02626b' : '#dee2e6',
                            transition: 'background-color 0.2s',
                            zIndex: 10,
                        }}
                        onMouseEnter={(e) => {
                            if (!isResizing) { e.currentTarget.style.backgroundColor = '#02626b'; }
                        }}
                        onMouseLeave={(e) => {
                            if (!isResizing) { e.currentTarget.style.backgroundColor = '#dee2e6'; }
                        }}
                    />
                </Box>

                {/* RIGHT CONTENT */}
                <Box style={{ flex: 1, overflowY: 'auto', backgroundColor: '#f8f9fa' }}>
                    <Container fluid p="lg">
                        <PengisianHeader
                            queueNumber={queueNumber}
                            patientData={currentQueue.patientInfo}
                            status={currentQueue.status}
                            statusColor={currentQueue.statusColor}
                            secondaryStatus={currentQueue.secondaryStatus}
                            secondaryStatusColor={currentQueue.secondaryStatusColor}
                            date="18 Sept 2024"
                            activeMainTab={mainTab}
                            onMainTabChange={setMainTab}
                        />

                        <Box mt="md">
                            {mainTab === 'assessment-awal' ? (
                                <AssessmentAwalTab queueNumber={queueNumber} />
                            ) : (
                                <KonsultasiTab queueNumber={queueNumber} />
                            )}
                        </Box>

                        {/* Footer Buttons — conditional berdasarkan tab aktif */}
                        <Group
                            gap="md"
                            mt="xl"
                            pt="md"
                            style={{ borderTop: '1px solid #e9ecef' }}
                        >
                            {mainTab === 'assessment-awal' ? (
                                <>
                                    <Button
                                        variant="outline"
                                        color="#02626b"
                                        size="sm"
                                        radius="md"
                                        onClick={() => handleTambahPertanyaan('assessment-awal')}
                                        style={{ flex: 1 }}
                                    >
                                        Tambah Pertanyaan Assessment
                                    </Button>
                                    <Button
                                        variant="filled"
                                        color="#02626b"
                                        size="sm"
                                        radius="md"
                                        onClick={handleSimpan}
                                        style={{ flex: 1 }}
                                    >
                                        Simpan
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Button
                                        variant="outline"
                                        color="#02626b"
                                        size="sm"
                                        radius="md"
                                        onClick={handleAkhiri}
                                        style={{ flex: 1 }}
                                    >
                                        Simpan dan Akhiri
                                    </Button>
                                    <Button
                                        variant="filled"
                                        color="#02626b"
                                        size="sm"
                                        radius="md"
                                        onClick={handleSimpan}
                                        style={{ flex: 1 }}
                                    >
                                        Simpan
                                    </Button>
                                </>
                            )}
                        </Group>
                    </Container>
                </Box>
            </Box>
        </Box>
    );
}

export default function PengisianPage() {
    return (
        <Suspense>
            <PengisianContent />
        </Suspense>
    );
}