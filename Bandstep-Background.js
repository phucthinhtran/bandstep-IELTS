// Windows Script Host entry point for the Bandstep scheduled task.
(function () {
    if (WScript.Arguments.length !== 2) {
        WScript.Quit(2);
    }

    var controller = WScript.Arguments.Item(0);
    var nodePath = WScript.Arguments.Item(1);
    var shell = new ActiveXObject('WScript.Shell');
    var powershell = shell.ExpandEnvironmentStrings('%SystemRoot%') +
        '\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';

    function quote(path) {
        if (path.indexOf('"') !== -1) {
            WScript.Quit(2);
        }
        return '"' + path + '"';
    }

    var command = quote(powershell) + ' -NoLogo -NoProfile -NonInteractive -File ' +
        quote(controller) + ' Run -NodePath ' + quote(nodePath);
    WScript.Quit(shell.Run(command, 0, true));
})();
