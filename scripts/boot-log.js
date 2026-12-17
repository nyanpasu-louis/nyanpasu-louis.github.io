// boot.md 中的固件、引导程序和内核日志。
const bootLog = [
`DDR Version V1.16
LPDDR4X, 2112MHz

channel[0] BW=16 Col=10 Bk=8 CS0 Row=17
channel[1] BW=16 Col=10 Bk=8 CS0 Row=17
channel[2] BW=16 Col=10 Bk=8 CS0 Row=17
channel[3] BW=16 Col=10 Bk=8 CS0 Row=17

Manufacturer ID: 0xff
Memory size: 8192MB

change to 528MHz
change to 1068MHz
change to 1560MHz
change to 2112MHz
out

U-Boot SPL 2025.01

Trying to boot from MMC1

Loading FIT image...
Checking hash(es) for config-1 ... OK
Checking hash(es) for uboot ... OK
Checking hash(es) for atf-1 ... OK
Checking hash(es) for fdt-1 ... OK

Jumping to U-Boot via ARM Trusted Firmware

NOTICE:  BL31: v2.10
NOTICE:  BL31: Rockchip release version
INFO:    ARM GICv3 driver initialized
INFO:    Using opteed secure payload dispatcher
INFO:    BL31: Initializing runtime services
INFO:    BL31: Preparing for EL3 exit
INFO:    Entry point address = 0x200000
INFO:    SPSR = 0x3c9`,
`U-Boot 2025.01

Model: Cat RK3588
SoC:   Rockchip RK3588
DRAM:  8 GiB

MMC:   mmc@fe2c0000: 0, mmc@fe2e0000: 1
Loading Environment from MMC... OK

In:    serial
Out:   serial
Err:   serial

Net:   eth0: ethernet@fe1b0000

Scanning mmc 1:1...
Found /ext/extnyanos.conf

Retrieving file: /extnyanos/extnyanos.conf
1: NyanOS

Retrieving file: /Image
32841728 bytes read in 184 ms

Retrieving file: /initramfs-nyanos.img
12845056 bytes read in 96 ms

Retrieving file: /dtbs/rockchip/rk3588-cat.dtb
124816 bytes read in 8 ms

## Flattened Device Tree blob at 0x0a100000
   Booting using the fdt blob at 0x0a100000
   Loading Ramdisk ... OK
   Loading Device Tree ... OK

Starting kernel ...`,
`[    0.000000] Booting NyanOS on physical CPU 0x0000000000
[    0.000000] NyanOS version 6.12.0-cat
[    0.000000] Machine model: Cat RK3588
[    0.000000] efi: UEFI not found.
[    0.000000] Reserved memory: created CMA memory pool
[    0.000000] OF: reserved mem: initialized node dma-pool
[    0.000000] NUMA: No NUMA configuration found
[    0.000000] psci: probing for conduit method from DT.
[    0.000000] psci: PSCIv1.1 detected in firmware.
[    0.000000] percpu: Embedded 32 pages/cpu
[    0.000000] Detected VIPT I-cache on CPU0
[    0.000000] CPU features: detected: ARM erratum
[    0.000000] alternatives: applying boot alternatives
[    0.000000] Kernel command line: console=ttyS2,1500000
[    0.000000] Memory: 7856128K/8388608K available
[    0.000000] SLUB: HWalign=64, CPUs=8, Nodes=1
[    0.000000] GICv3: GIC: Using split EOI/Deactivate mode
[    0.000000] timer: cp15 timer(s) running at 24.00MHz
[    0.000001] sched_clock: 56 bits at 24MHz
[    0.001284] Console: colour dummy device 80x25
[    0.021384] smp: Bringing up secondary CPUs ...
[    0.022841] CPU1: Booted secondary processor
[    0.024183] CPU2: Booted secondary processor
[    0.025491] CPU3: Booted secondary processor
[    0.027381] CPU4: Booted secondary processor
[    0.029184] CPU5: Booted secondary processor
[    0.031284] CPU6: Booted secondary processor
[    0.033841] CPU7: Booted secondary processor
[    0.034182] smp: Brought up 1 node, 8 CPUs
[    0.034291] SMP: Total of 8 processors activated.
[    0.034512] CPU features: detected: 32-bit EL0 Support
[    0.034721] CPU features: detected: CRC32 instructions
[    0.035182] CPU: All CPU(s) started at EL2
[    0.035391] alternatives: applying system-wide alternatives
[    0.128341] pinctrl core: initialized pinctrl subsystem
[    0.142381] NET: Registered PF_NETLINK protocol family
[    0.158291] DMA: preallocated 1024 KiB pool
[    0.183412] rockchip-pinctrl pinctrl: probed
[    0.214823] iommu: Default domain type: Translated
[    0.238412] SCSI subsystem initialized
[    0.251839] usbcore: registered new interface driver usbfs
[    0.273184] usbcore: registered new interface driver hub
[    0.294832] i2c_dev: i2c /dev entries driver
[    0.318492] Serial: 8250/16550 driver initialized
[    0.341829] printk: console [ttyS2] enabled
[    0.392841] rockchip-drm display-subsystem: bound vop2
[    0.418392] [drm] Initialized rockchip
[    0.482913] mmc0: SDHCI controller initialized
[    0.518291] mmc0: new HS400 MMC card
[    0.531842] mmcblk0: mmc0:0001 58.2 GiB
[    0.542193] mmcblk0: p1 p2
[    0.583412] input: gpio-keys as /devices/platform/gpio-keys
[    0.621384] Bluetooth: Core ver 2.22
[    0.718492] NET: Registered PF_INET6 protocol family
[    1.128491] Run /init as init process
[    1.231842] Waiting for root device /dev/mmcblk0p2...
[    1.418293] EXT4-fs (mmcblk0p2): mounted filesystem
[    1.528391] EXT4-fs (mmcblk0p2): re-mounted
[    1.631842] systemd[1]: systemd running in system mode.
[    1.642193] systemd[1]: Detected architecture arm64.

Welcome to NyanOS!

[  OK  ] Created slice System Slice.
[  OK  ] Started Journal Service.
[  OK  ] Started Device Event Manager.
[  OK  ] Finished Load Kernel Modules.
[  OK  ] Finished Apply Kernel Variables.
[  OK  ] Mounted /boot.
[  OK  ] Mounted /tmp.
[  OK  ] Reached target Local File Systems.
[  OK  ] Started D-Bus System Message Bus.
[  OK  ] Started Network Manager.
[  OK  ] Started Bluetooth Service.
[  OK  ] Started Login Service.
[  OK  ] Started Serial Getty on ttyS2.
[  OK  ] Reached target Multi-User System.`
]
