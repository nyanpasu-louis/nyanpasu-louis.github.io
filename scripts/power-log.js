// 关机、挂起与唤醒的串口日志。
const powerLogs = {
  shutdown: `The system will power off now!

[  OK  ] Stopped target Graphical Interface.
[  OK  ] Stopped target Multi-User System.
[  OK  ] Stopped target Login Prompts.
         Stopping OpenBSD Secure Shell server...
         Stopping Network Manager...
         Stopping System Logging Service...
         Stopping User Login Management...
[  OK  ] Stopped OpenBSD Secure Shell server.
[  OK  ] Stopped Network Manager.
[  OK  ] Stopped System Logging Service.
[  OK  ] Stopped User Login Management.
[  OK  ] Stopped target Network.
[  OK  ] Stopped target Basic System.
[  OK  ] Stopped target Sockets.
[  OK  ] Stopped target System Initialization.
         Unmounting /boot/efi...
         Unmounting /boot...
         Unmounting /home...
[  OK  ] Unmounted /boot/efi.
[  OK  ] Unmounted /boot.
[  OK  ] Unmounted /home.
[  OK  ] Stopped target Local File Systems.
[  OK  ] Reached target Unmount All Filesystems.
[  OK  ] Reached target System Shutdown.
[  OK  ] Reached target Final Step.
[  OK  ] Finished System Power Off.
[  OK  ] Reached target System Power Off.
         Powering off.

[  0.421037] systemd-shutdown[1]: Syncing filesystems and block devices.
[  0.439281] systemd-shutdown[1]: Sending SIGTERM to remaining processes...
[  0.452916] systemd-journald[312]: Received SIGTERM from PID 1.
[  0.478231] systemd-shutdown[1]: Sending SIGKILL to remaining processes...
[  0.491052] systemd-shutdown[1]: Unmounting file systems.
[  0.512843] EXT4-fs (mmcblk0p2): re-mounted. Quota mode: none.
[  0.529174] systemd-shutdown[1]: All filesystems unmounted.
[  0.538201] systemd-shutdown[1]: Deactivating swaps.
[  0.549382] systemd-shutdown[1]: All swaps deactivated.
[  0.561027] systemd-shutdown[1]: Detaching loop devices.
[  0.579312] systemd-shutdown[1]: All loop devices detached.
[  0.592847] systemd-shutdown[1]: Powering off.
[  0.614209] kvm: exiting hardware virtualization
[  0.632814] Power down`,
  suspend: `[  OK  ] Reached target Sleep.
         Starting System Suspend...

[  0.421037] systemd-sleep[1024]: Performing sleep operation 'suspend'...
[  0.439281] PM: suspend entry (deep)
[  0.452916] Filesystems sync: 0.013 seconds
[  0.478231] Freezing user space processes
[  0.481052] Freezing user space processes completed (elapsed 0.002 seconds)
[  0.482843] OOM killer disabled.
[  0.489174] Freezing remaining freezable tasks
[  0.491207] Freezing remaining freezable tasks completed (elapsed 0.001 seconds)
[  0.498201] printk: Suspending console(s) (use no_console_suspend to debug)
[  0.519382] PM: suspend of devices complete after 20.843 msecs
[  0.531027] PM: late suspend of devices complete after 11.321 msecs
[  0.539312] PM: noirq suspend of devices complete after 8.104 msecs
[  0.542847] Disabling non-boot CPUs ...
[  0.549216] CPU1: shutdown
[  0.551037] psci: CPU1 killed (polled 0 ms)
[  0.558291] CPU2: shutdown
[  0.560182] psci: CPU2 killed (polled 0 ms)
[  0.567329] CPU3: shutdown
[  0.569481] psci: CPU3 killed (polled 0 ms)`,
  resume: `[  0.571032] Enabling non-boot CPUs ...
[  0.574281] Detected VIPT I-cache on CPU1
[  0.575193] CPU1: Booted secondary processor 0x0000000001 [0x412fd050]
[  0.578231] CPU1 is up
[  0.581052] Detected VIPT I-cache on CPU2
[  0.582843] CPU2: Booted secondary processor 0x0000000002 [0x412fd050]
[  0.589174] CPU2 is up
[  0.591207] Detected VIPT I-cache on CPU3
[  0.598201] CPU3: Booted secondary processor 0x0000000003 [0x412fd050]
[  0.599382] CPU3 is up
[  0.611027] PM: noirq resume of devices complete after 11.284 msecs
[  0.629312] PM: early resume of devices complete after 18.102 msecs
[  0.692847] PM: resume of devices complete after 63.421 msecs
[  0.714209] OOM killer enabled.
[  0.721038] Restarting tasks ...
[  0.732814] Restarting tasks ... done.
[  0.739281] random: crng reseeded on system resumption
[  0.742916] PM: suspend exit
[  0.758231] systemd-sleep[1024]: System returned from sleep operation 'suspend'.

[  OK  ] Finished System Suspend.
[  OK  ] Stopped target Sleep.
[  OK  ] Reached target Suspend.
[  OK  ] Stopped target Suspend.`
}
