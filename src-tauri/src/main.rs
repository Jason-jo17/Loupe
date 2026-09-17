// Prevents additional console window on Windows in release if GUI
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use clap::Parser;
use loupe_lib::cli::{self, Cli, Commands};

fn main() {
    let args: Vec<String> = std::env::args().collect();

    // If subcommands like 'run' or flags like '--help' are supplied, execute headless CLI
    if args.len() > 1 && !args.iter().any(|a| a == "--gui") {
        let cli = Cli::parse();
        if let Some(Commands::Run { .. }) = &cli.command {
            let rt = tokio::runtime::Runtime::new().expect("Failed to create Tokio runtime");
            let exit_code = rt.block_on(async { cli::run_cli_command(&cli).await });
            std::process::exit(exit_code);
        }
    }

    // Otherwise launch desktop GUI Studio
    loupe_lib::run();
}
